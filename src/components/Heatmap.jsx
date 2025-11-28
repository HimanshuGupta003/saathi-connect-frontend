import React, { useEffect, useRef, useState } from 'react';

// A more robust helper to load a script and verify it's ready
const loadScript = (src, verificationFn) => {
    return new Promise((resolve, reject) => {
        // If the library is already available, resolve immediately
        if (verificationFn && verificationFn()) {
            return resolve();
        }

        // Check if the script tag already exists
        const existingScript = document.querySelector(`script[src="${src}"]`);
        if (existingScript) {
            // If it exists, it might be loading; wait for it to finish
            existingScript.addEventListener('load', () => {
                // Poll until the verification function passes
                let attempts = 0;
                const interval = setInterval(() => {
                    if (verificationFn && verificationFn()) {
                        clearInterval(interval);
                        resolve();
                    } else if (attempts > 50) { // Timeout after 5 seconds
                        clearInterval(interval);
                        reject(new Error(`Timeout waiting for library initialization from ${src}`));
                    }
                    attempts++;
                }, 100);
            });
            return;
        }

        const script = document.createElement('script');
        script.src = src;
        script.onload = () => {
            // After loading, poll until the verification function passes
            let attempts = 0;
            const interval = setInterval(() => {
                if (verificationFn && verificationFn()) {
                    clearInterval(interval);
                    resolve();
                } else if (attempts > 50) {
                    clearInterval(interval);
                    reject(new Error(`Timeout waiting for library initialization from ${src}`));
                }
                attempts++;
            }, 100);
        };
        script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
        document.body.appendChild(script);
    });
};


// Helper to load CSS
const loadCss = (href) => {
    if (document.querySelector(`link[href="${href}"]`)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
};

const Heatmap = ({ data }) => {
    const mapContainerRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const clusterLayerRef = useRef(null);
    const [isMapReady, setIsMapReady] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false); // State for fullscreen mode

    // This effect runs once to set up the map and its libraries
    useEffect(() => {
        loadCss('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css');
        loadCss('https://unpkg.com/leaflet.markercluster@1.4.1/dist/MarkerCluster.css');
        loadCss('https://unpkg.com/leaflet.markercluster@1.4.1/dist/MarkerCluster.Default.css');

        // Chain the loading of scripts, verifying each one is ready before proceeding
        loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', () => window.L)
            .then(() => loadScript(
                'https://unpkg.com/leaflet.markercluster@1.4.1/dist/leaflet.markercluster.js',
                // Verification function: checks if the plugin is attached to Leaflet
                () => window.L && typeof window.L.markerClusterGroup === 'function'
            ))
            .then(() => {
                if (mapContainerRef.current && !mapInstanceRef.current) {
                    const map = window.L.map(mapContainerRef.current).setView([22.5726, 88.3639], 5);
                    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                        attribution: '&copy; OpenStreetMap contributors'
                    }).addTo(map);
                    mapInstanceRef.current = map;
                    setIsMapReady(true);
                }
            })
            .catch(error => console.error("Map initialization failed:", error));
    }, []);

    // This effect runs whenever the data changes to update the markers
    useEffect(() => {
        if (!isMapReady || !mapInstanceRef.current) return;

        const map = mapInstanceRef.current;

        if (clusterLayerRef.current) {
            map.removeLayer(clusterLayerRef.current);
        }

        if (!data || !data.features || data.features.length === 0) {
            map.setView([22.5726, 88.3639], 5);
            return;
        }

        const markers = window.L.markerClusterGroup();

        data.features.forEach(feature => {
            const [lng, lat] = feature.geometry.coordinates;
            const marker = window.L.marker([lat, lng]);
            marker.bindPopup(`<b>${feature.properties.category}</b><br>Priority: ${feature.properties.priority}`);
            markers.addLayer(marker);
        });

        map.addLayer(markers);
        clusterLayerRef.current = markers;

        try {
            map.fitBounds(markers.getBounds(), { padding: [50, 50] });
        } catch (e) {
            if (data.features.length === 1) {
                const [lng, lat] = data.features[0].geometry.coordinates;
                map.setView([lat, lng], 13);
            }
        }

    }, [data, isMapReady]);
    
    // --- NEW: Effect to resize map on fullscreen toggle ---
    useEffect(() => {
        if (mapInstanceRef.current) {
            // A short delay allows the container to resize before Leaflet recalculates
            setTimeout(() => {
                mapInstanceRef.current.invalidateSize();
            }, 100);
        }
    }, [isFullscreen]);

    const toggleFullscreen = () => {
        setIsFullscreen(!isFullscreen);
    };

    return (
        // Wrapper div handles fullscreen styling
        <div className={isFullscreen ? 'fixed inset-0 z-50 bg-white' : 'relative w-full h-full'}>
            <div ref={mapContainerRef} style={{ height: '100%', width: '100%' }}>
                {!isMapReady && <div className="flex items-center justify-center h-full text-gray-500">Loading Map...</div>}
            </div>
            
            {/* Fullscreen Button */}
            <button
                onClick={toggleFullscreen}
                className="absolute top-2 right-2 z-[1000] bg-white p-2 rounded-md shadow-lg hover:bg-gray-100 border border-gray-300"
                title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
                {isFullscreen ? (
                    <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 3h6v6m-2-2L13 11m-2 10H5v-6m2 2l6-6m-6 0h6v6"></path></svg>
                ) : (
                    <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4h4m12 0h-4v4m-4 8v4h4m-12 0h4v-4"></path></svg>
                )}
            </button>
        </div>
    );
};

export default Heatmap;

