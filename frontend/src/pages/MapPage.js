import Map from '../components/Map';

const MapPage = () => (
  <>
    <div className="page-header">
      <h1>Campus map</h1>
      <p>Approved events from your circles, on a 3D map of campus. Click a pin to RSVP.</p>
    </div>
    <Map />
  </>
);

export default MapPage;
