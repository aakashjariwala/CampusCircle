// Shown instead of a Mapbox map when no access token is set, so the rest of the page still works.
export const hasMapboxToken = Boolean(process.env.REACT_APP_MAPBOX_TOKEN);

const MapPlaceholder = ({ height = 350 }) => (
  <div className="map-placeholder" style={{ height }}>
    <p>The campus map needs a Mapbox token.</p>
    <p>
      Set <code>REACT_APP_MAPBOX_TOKEN</code> in <code>frontend/.env</code> to turn it on.
    </p>
  </div>
);

export default MapPlaceholder;
