import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import type { MapMouseEvent } from '@vis.gl/react-google-maps';
import {
  Compass,
  ExternalLink,
  Loader2,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/synsolariseData';
import { SectionHeadline } from './SectionHeadline';

const SAVED_PLACE_ID_KEY = 'synsolarise_google_place_id';

// Neutral Pakistan coastal metro viewport to initialize map frame (never labeled as a verified office pin)
const DEFAULT_MAP_VIEWPORT: google.maps.LatLngLiteral = {
  lat: 24.8607,
  lng: 67.0011,
};

const QUICK_SERVICE_QUERIES: { id: string; label: string; query: string }[] = [
  { id: 'synsolarise', label: 'Find SYNSOLARISE', query: 'SYNSOLARISE Pakistan' },
  { id: 'karachi-dha', label: 'DHA Karachi Hub', query: 'DHA Karachi, Pakistan' },
  { id: 'karachi-askari', label: 'Karachi Central', query: 'Karachi, Pakistan' },
  { id: 'lahore', label: 'Lahore Service Hub', query: 'Lahore, Pakistan' },
  { id: 'islamabad', label: 'Islamabad Service Hub', query: 'Islamabad, Pakistan' },
];

interface ResolvedPlacePin {
  source: 'google-place' | 'survey-click';
  placeId?: string;
  title: string;
  address: string;
  position: google.maps.LatLngLiteral;
  googleMapsURI?: string;
  rating?: number | null;
  userRatingCount?: number | null;
  isPinnedAsOffice?: boolean;
}

interface SynsolariseMapSectionProps {
  onSelectLocationForSurvey?: (locationSummary: string) => void;
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('QuotaExceededError') ||
    msg.includes('OverQuotaMapError') ||
    msg.includes('429')
  );
}

function notifyQuotaIfExhausted(err: unknown): boolean {
  if (isQuotaError(err)) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    return true;
  }
  return false;
}

function toLatLngLiteral(
  loc: google.maps.LatLng | google.maps.LatLngLiteral | null | undefined
): google.maps.LatLngLiteral | null {
  if (!loc) return null;
  if (typeof (loc as google.maps.LatLng).lat === 'function') {
    const ll = loc as google.maps.LatLng;
    return { lat: ll.lat(), lng: ll.lng() };
  }
  const lit = loc as google.maps.LatLngLiteral;
  if (typeof lit.lat === 'number' && typeof lit.lng === 'number') {
    return { lat: lit.lat, lng: lit.lng };
  }
  return null;
}

function buildGoogleMapsPinUrl(pin: ResolvedPlacePin): string {
  if (pin.googleMapsURI) {
    return pin.googleMapsURI;
  }
  const base = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${pin.position.lat.toFixed(6)},${pin.position.lng.toFixed(6)}`
  )}`;
  return pin.placeId ? `${base}&query_place_id=${encodeURIComponent(pin.placeId)}` : base;
}

interface MapWorkspaceProps {
  onSelectLocationForSurvey?: (locationSummary: string) => void;
}

function InteractiveMapWorkspace({ onSelectLocationForSurvey }: MapWorkspaceProps) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const loadingStatus = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();

  const [searchInput, setSearchInput] = useState('');
  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Checking Google Maps for SYNSOLARISE listing or select any office/installation site...'
  );
  const [activePin, setActivePin] = useState<ResolvedPlacePin | null>(null);
  const [infoWindowOpen, setInfoWindowOpen] = useState(false);
  const [savedOfficePlaceId, setSavedOfficePlaceId] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(SAVED_PLACE_ID_KEY);
    } catch {
      return null;
    }
  });

  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const initialLookupDoneRef = useRef(false);

  const focusMapOnPlace = useCallback(
    (place: google.maps.places.Place, customTitle?: string, isOffice = false) => {
      const coords = toLatLngLiteral(place.location);
      if (!coords) return false;

      const pin: ResolvedPlacePin = {
        source: 'google-place',
        placeId: place.id,
        title: customTitle || place.displayName || 'Selected Location',
        address: place.formattedAddress || 'Verified Google Maps location',
        position: coords,
        googleMapsURI: place.googleMapsURI ?? undefined,
        rating: place.rating ?? null,
        userRatingCount: place.userRatingCount ?? null,
        isPinnedAsOffice: isOffice,
      };

      setActivePin(pin);
      setInfoWindowOpen(true);

      if (map) {
        if (place.viewport) {
          map.fitBounds(place.viewport);
        } else {
          map.panTo(coords);
          map.setZoom(15);
        }
      }
      return true;
    },
    [map]
  );

  // Run a live Place.searchByText via the Maps JS SDK Places library (CORS-safe)
  const runPlaceTextSearch = useCallback(
    async (textQuery: string, isInitialAutoCheck = false) => {
      if (!placesLib || !textQuery.trim()) return;
      setIsSearching(true);
      setSuggestions([]);

      try {
        const response = await placesLib.Place.searchByText({
          textQuery: textQuery.trim(),
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'viewport',
            'googleMapsURI',
            'rating',
            'userRatingCount',
          ],
          maxResultCount: 3,
          language: 'en',
          region: 'PK',
        });

        const firstPlace = response.places?.[0];
        if (firstPlace && focusMapOnPlace(firstPlace, undefined, textQuery.toLowerCase().includes('synsolarise'))) {
          setStatusMessage(
            `Pinned "${firstPlace.displayName || textQuery}" from live Google Maps search.`
          );
        } else if (isInitialAutoCheck) {
          setStatusMessage(
            'Search your exact SYNSOLARISE showroom, office plaza, or site address below (or click anywhere on the map to pin a site survey point).'
          );
        } else {
          setStatusMessage(
            `No exact Google Places match returned for "${textQuery}". Try searching your neighborhood, street, or city, or click directly on the map.`
          );
        }
      } catch (err) {
        if (notifyQuotaIfExhausted(err)) {
          setStatusMessage('Google Maps search quota reached.');
        } else {
          setStatusMessage(
            'Unable to reach Google Places search right now. You can still click directly on the map to drop a site pin.'
          );
        }
      } finally {
        setIsSearching(false);
      }
    },
    [placesLib, focusMapOnPlace]
  );

  // Initial load: restore saved verified office Place ID OR check live Google Places for SYNSOLARISE
  useEffect(() => {
    if (!placesLib || initialLookupDoneRef.current) return;
    initialLookupDoneRef.current = true;

    const hydrateInitial = async () => {
      if (savedOfficePlaceId) {
        try {
          const savedPlace = new placesLib.Place({ id: savedOfficePlaceId });
          await savedPlace.fetchFields({
            fields: [
              'id',
              'displayName',
              'formattedAddress',
              'location',
              'viewport',
              'googleMapsURI',
              'rating',
              'userRatingCount',
            ],
          });
          if (focusMapOnPlace(savedPlace, undefined, true)) {
            setStatusMessage(
              `Loaded saved SYNSOLARISE pinned location: ${savedPlace.displayName || savedPlace.formattedAddress}.`
            );
            return;
          }
        } catch (err) {
          if (notifyQuotaIfExhausted(err)) {
            setStatusMessage('Google Maps lookup quota reached.');
            return;
          }
        }
      }
      void runPlaceTextSearch('SYNSOLARISE Pakistan', true);
    };

    void hydrateInitial();
  }, [placesLib, savedOfficePlaceId, focusMapOnPlace, runPlaceTextSearch]);

  // Modern AutocompleteSuggestion with AutocompleteSessionToken
  useEffect(() => {
    if (!placesLib) return;
    const trimmed = searchInput.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsSuggesting(false);
      return;
    }

    const timer = window.setTimeout(async () => {
      setIsSuggesting(true);
      try {
        if (!sessionTokenRef.current) {
          sessionTokenRef.current = new placesLib.AutocompleteSessionToken();
        }
        const res = await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: trimmed,
          sessionToken: sessionTokenRef.current,
          includedRegionCodes: ['pk'],
          language: 'en',
        });
        setSuggestions(res.suggestions ?? []);
      } catch (err) {
        notifyQuotaIfExhausted(err);
        setSuggestions([]);
      } finally {
        setIsSuggesting(false);
      }
    }, 260);

    return () => window.clearTimeout(timer);
  }, [placesLib, searchInput]);

  const handleSelectSuggestion = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      setIsSearching(true);
      setSuggestions([]);

      try {
        const place = suggestion.placePrediction.toPlace();
        await place.fetchFields({
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'viewport',
            'googleMapsURI',
            'rating',
            'userRatingCount',
          ],
        });
        focusMapOnPlace(place);
        setSearchInput(place.displayName || place.formattedAddress || '');
        setStatusMessage(`Pinned "${place.displayName || place.formattedAddress}" on Google Maps.`);
      } catch (err) {
        if (!notifyQuotaIfExhausted(err)) {
          setStatusMessage('Could not load details for that place. Please try another query.');
        }
      } finally {
        // Consume/reset session token per billing best practice
        sessionTokenRef.current = null;
        setIsSearching(false);
      }
    },
    [placesLib, focusMapOnPlace]
  );

  const handleMapClick = useCallback(
    (ev: MapMouseEvent) => {
      const latLng = ev.detail?.latLng;
      if (!latLng) return;

      const pin: ResolvedPlacePin = {
        source: 'survey-click',
        placeId: ev.detail?.placeId ?? undefined,
        title: 'SYNSOLARISE Site / Office Pin',
        address: `Pinned coordinates: ${latLng.lat.toFixed(5)}, ${latLng.lng.toFixed(5)}`,
        position: { lat: latLng.lat, lng: latLng.lng },
      };

      setActivePin(pin);
      setInfoWindowOpen(true);
      setStatusMessage(
        `Custom pin dropped at ${latLng.lat.toFixed(5)}, ${latLng.lng.toFixed(5)}. Click "Send Pin to WhatsApp" or "Use for Site Survey" below.`
      );
    },
    []
  );

  const handleSaveAsOfficePin = useCallback(() => {
    if (!activePin?.placeId) return;
    try {
      window.localStorage.setItem(SAVED_PLACE_ID_KEY, activePin.placeId);
      setSavedOfficePlaceId(activePin.placeId);
      setActivePin((prev) => (prev ? { ...prev, isPinnedAsOffice: true } : prev));
      setStatusMessage(
        `Saved "${activePin.title}" as your preferred SYNSOLARISE map reference in this browser.`
      );
    } catch {
      // Ignore storage errors
    }
  }, [activePin]);

  const handleClearSavedPin = useCallback(() => {
    try {
      window.localStorage.removeItem(SAVED_PLACE_ID_KEY);
    } catch {
      // Ignore storage errors
    }
    setSavedOfficePlaceId(null);
    setActivePin(null);
    setInfoWindowOpen(false);
    setStatusMessage('Cleared saved SYNSOLARISE office pin. Search or click the map to select a new location.');
  }, []);

  const hasApiError =
    loadingStatus === APILoadingStatus.FAILED || loadingStatus === APILoadingStatus.AUTH_FAILURE;

  const activeMapsUrl = activePin
    ? buildGoogleMapsPinUrl(activePin)
    : 'https://www.google.com/maps/search/?api=1&query=SYNSOLARISE+Pakistan';

  const whatsappLocationText = activePin
    ? `Hello ${COMPANY_INFO.owner} (${COMPANY_INFO.name}), here is the Google Maps pin for consultation/site survey:\nLocation: ${activePin.title}\nAddress: ${activePin.address}\nMap Link: ${activeMapsUrl}`
    : `Hello ${COMPANY_INFO.owner} (${COMPANY_INFO.name}), please share your live SYNSOLARISE office Google Maps location or schedule a site survey.`;

  const whatsappUrl = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(whatsappLocationText)}`;

  return (
    <div className="space-y-6">
      {/* Top Search + Quick Lookup Controls */}
      <div className="rounded-2xl border border-slate-200 dark:border-sky-400/20 bg-slate-50 dark:bg-[#0B1F3A] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
          {/* Autocomplete Search Bar */}
          <div className="lg:col-span-7 relative">
            <label htmlFor="synsolarise-map-search" className="sr-only">
              Search SYNSOLARISE office or installation site on Google Maps
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="synsolarise-map-search"
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void runPlaceTextSearch(searchInput);
                    }
                  }}
                  placeholder="Search SYNSOLARISE, DHA Karachi, Askari, Lahore, or your site address..."
                  className="w-full pl-10 pr-9 py-2.5 min-h-[44px] rounded-lg border border-slate-300 dark:border-sky-400/30 bg-white dark:bg-[#08162B] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-emerald-400"
                />
                {(isSuggesting || isSearching) && (
                  <Loader2
                    className="w-4 h-4 text-emerald-600 animate-spin absolute right-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                )}
              </div>
              <button
                type="button"
                onClick={() => void runPlaceTextSearch(searchInput || 'SYNSOLARISE Pakistan')}
                disabled={isSearching || !placesLib}
                className="btn-solar-primary inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full text-xs sm:text-sm font-semibold disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                Search Map
              </button>
            </div>

            {/* Live Google Autocomplete Suggestions Dropdown */}
            {suggestions.length > 0 && (
              <ul
                role="listbox"
                aria-label="Google Maps place suggestions"
                className="absolute left-0 right-0 mt-1.5 rounded-xl border border-slate-200 dark:border-sky-400/30 bg-white dark:bg-[#08162B] shadow-xl z-30 divide-y divide-slate-100 dark:divide-sky-400/15 max-h-64 overflow-y-auto"
              >
                {suggestions.map((sug, idx) => {
                  const text = sug.placePrediction?.text?.text;
                  if (!text) return null;
                  return (
                    <li key={`${sug.placePrediction?.placeId ?? idx}`}>
                      <button
                        type="button"
                        onClick={() => void handleSelectSuggestion(sug)}
                        className="w-full text-left px-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 hover:bg-emerald-50 dark:hover:bg-[#133159] flex items-center gap-2.5 cursor-pointer"
                      >
                        <MapPin
                          className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{text}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Quick Action Buttons */}
          <div className="lg:col-span-5 flex flex-wrap items-center gap-2.5 lg:justify-end">
            <a
              href={activeMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-glass-premium inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full text-xs font-semibold text-[#0B1F3A] dark:text-white"
            >
              <Navigation className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              Open in Google Maps
              <ExternalLink className="w-3 h-3 opacity-70" />
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp-premium inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full text-xs font-bold"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Send Pin on WhatsApp
            </a>
          </div>
        </div>

        {/* Quick Live Search Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            Quick Lookup:
          </span>
          {QUICK_SERVICE_QUERIES.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={!placesLib || isSearching}
              onClick={() => void runPlaceTextSearch(item.query)}
              className="interactive-tile-lift px-3 py-1.5 rounded-md text-xs font-medium bg-white dark:bg-[#0F2747] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-sky-400/25 hover:border-emerald-600 hover:text-emerald-700 dark:hover:text-emerald-300 cursor-pointer disabled:opacity-50"
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2">
          <Compass className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <span>{statusMessage}</span>
        </p>
      </div>

      {/* Main Split: Interactive Google Map + Selected Pin Details Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Map Container (Explicit CSS Height per CF2) */}
        <div className="lg:col-span-8">
          <div className="w-full h-[420px] sm:h-[480px] rounded-2xl overflow-hidden border border-slate-300 dark:border-sky-400/30 bg-slate-100 dark:bg-[#0B1F3A] relative shadow-sm">
            {hasApiError ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                <MapPin className="w-10 h-10 text-amber-600" aria-hidden="true" />
                <p className="font-display text-lg font-bold text-[#0B1F3A] dark:text-white">
                  Unable to load interactive Google Map right now
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md">
                  Please check your network or API quota, or open SYNSOLARISE directly on Google
                  Maps below.
                </p>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=SYNSOLARISE+Pakistan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-cobalt-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold"
                >
                  Open SYNSOLARISE in Google Maps
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ) : (
              <GoogleMap
                defaultCenter={DEFAULT_MAP_VIEWPORT}
                defaultZoom={11}
                mapId="DEMO_MAP_ID"
                gestureHandling="greedy"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                onClick={handleMapClick}
                style={{ width: '100%', height: '100%' }}
              >
                {activePin && (
                  <AdvancedMarker
                    ref={markerRef}
                    position={activePin.position}
                    title={activePin.title}
                    onClick={() => setInfoWindowOpen(true)}
                  >
                    <Pin
                      background={activePin.source === 'google-place' ? '#047857' : '#0284C7'}
                      borderColor="#0B1F3A"
                      glyphColor="#FFFFFF"
                    />
                  </AdvancedMarker>
                )}

                {activePin && infoWindowOpen && marker && (
                  <InfoWindow anchor={marker} onCloseClick={() => setInfoWindowOpen(false)}>
                    <div className="text-slate-900 max-w-[240px] p-1 space-y-1.5">
                      <p className="font-bold text-sm text-[#0B1F3A] leading-snug">
                        {activePin.title}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">{activePin.address}</p>
                      {typeof activePin.rating === 'number' && (
                        <p className="text-xs font-semibold text-amber-700">
                          Google Rating: {activePin.rating.toFixed(1)}
                          {typeof activePin.userRatingCount === 'number'
                            ? ` (${activePin.userRatingCount} reviews)`
                            : ''}
                        </p>
                      )}
                      <a
                        href={activeMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline pt-0.5"
                      >
                        Directions on Google Maps
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            )}
          </div>
        </div>

        {/* Right Card: Active Pin Actions & Direct Contact */}
        <div className="card-surface-gradient card-interactive-lift group lg:col-span-4 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 dark:border-sky-400/20 p-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400">
                  SYNSOLARISE Location Pin
                </p>
                <h3 className="font-display text-lg font-bold text-[#0B1F3A] dark:text-white mt-0.5">
                  {activePin ? activePin.title : 'Select or Search Your Pin'}
                </h3>
              </div>
              <span className="icon-frame-emerald w-9 h-9 rounded-lg inline-flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>

            {activePin ? (
              <div className="card-surface-gradient rounded-xl border border-slate-200 dark:border-sky-400/20 p-4 space-y-2.5 text-sm">
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activePin.address}
                </p>
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  GPS: {activePin.position.lat.toFixed(5)}, {activePin.position.lng.toFixed(5)}
                </p>

                <div className="pt-2 flex flex-wrap gap-2">
                  {activePin.placeId && !activePin.isPinnedAsOffice && (
                    <button
                      type="button"
                      onClick={handleSaveAsOfficePin}
                      className="btn-cobalt-glow inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Save as Office Pin
                    </button>
                  )}

                  {savedOfficePlaceId && (
                    <button
                      type="button"
                      onClick={handleClearSavedPin}
                      className="btn-glass-premium inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Saved Pin
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-sky-400/30 bg-white dark:bg-[#08162B] p-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Search for <strong>SYNSOLARISE</strong>, choose a service hub above, or click
                anywhere on the Google Map to drop a pin for your solar installation site survey.
              </div>
            )}

            {onSelectLocationForSurvey && activePin && (
              <button
                type="button"
                onClick={() =>
                  onSelectLocationForSurvey(
                    `Google Maps Pin: ${activePin.title} (${activePin.address}) — ${activeMapsUrl}`
                  )
                }
                className="btn-solar-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full text-xs sm:text-sm font-bold cursor-pointer"
              >
                Use Pinned Location for Site Survey
              </button>
            )}
          </div>

          {/* Direct Team Dispatch Card */}
          <div className="card-surface-gradient rounded-xl border border-slate-200 dark:border-sky-400/20 p-4 space-y-3">
            <div>
              <p className="font-display text-sm font-bold text-[#0B1F3A] dark:text-white">
                {COMPANY_INFO.name} Field Engineering Team
              </p>
              <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                {COMPANY_INFO.owner} · {COMPANY_INFO.designation}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={COMPANY_INFO.phoneHref}
                className="btn-glass-premium inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold text-[#0B1F3A] dark:text-white"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                {COMPANY_INFO.phoneDisplay}
              </a>
              <a
                href={COMPANY_INFO.whatsappHref2}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp-premium inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                {COMPANY_INFO.phoneDisplay2}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SynsolariseMapSection({ onSelectLocationForSurvey }: SynsolariseMapSectionProps) {
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ?? '';

  return (
    <section
      id="google-location-map"
      className="bg-white dark:bg-[#071426] py-14 lg:py-20 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <SectionHeadline kicker="Google Maps & Site Locator">
              Find <span className="text-emerald-700 dark:text-emerald-400">SYNSOLARISE</span> &amp;
              Pin Your Solar Site on Google Maps
            </SectionHeadline>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
              Search SYNSOLARISE or your residential, commercial, or industrial project location on
              interactive Google Maps, get turn-by-turn directions, or send your exact site pin to{' '}
              {COMPANY_INFO.owner} on WhatsApp.
            </p>
          </div>

          <a
            href="https://www.google.com/maps/search/?api=1&query=SYNSOLARISE+Pakistan"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg text-xs sm:text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-slate-900 dark:bg-sky-600 dark:hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <Navigation className="w-4 h-4" aria-hidden="true" />
            Search SYNSOLARISE on Google Maps
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {mapsApiKey ? (
          <APIProvider
            apiKey={mapsApiKey}
            libraries={['marker', 'places']}
            language="en"
            region="PK"
          >
            <InteractiveMapWorkspace onSelectLocationForSurvey={onSelectLocationForSurvey} />
          </APIProvider>
        ) : (
          <div className="card-surface-gradient card-interactive-lift rounded-2xl border border-slate-200 dark:border-sky-400/25 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-semibold uppercase tracking-wider">
                <MapPin className="w-4 h-4" aria-hidden="true" />
                Google Maps Location Ready
              </div>
              <h3 className="font-display text-xl font-bold text-[#0B1F3A] dark:text-white">
                Open SYNSOLARISE on Google Maps or Request Live Office Pin
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Google Maps API key is configuring for the interactive embed. You can immediately
                launch Google Maps or request our live WhatsApp GPS pin from {COMPANY_INFO.owner} (
                {COMPANY_INFO.phoneDisplay}).
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href="https://www.google.com/maps/search/?api=1&query=SYNSOLARISE+Pakistan"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-cobalt-glow inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full text-sm font-semibold"
              >
                <Navigation className="w-4 h-4" />
                Open in Google Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={`${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
                  `Hello ${COMPANY_INFO.owner} (${COMPANY_INFO.name}), please share your live Google Maps location pin.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp-premium inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full text-sm font-bold"
              >
                <MessageCircle className="w-4 h-4" />
                Request WhatsApp Pin
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
