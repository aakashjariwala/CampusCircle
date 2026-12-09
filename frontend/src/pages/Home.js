import CircleBrowser from '../components/CircleBrowser';

const Home = () => (
  <CircleBrowser
    endpoint="/api/circles/user"
    joined
    title="My circles"
    subtitle="The groups you're in. Open one to chat, see members and plan events."
    emptyText="You haven't joined any circles yet. Find some in Discover."
  />
);

export default Home;
