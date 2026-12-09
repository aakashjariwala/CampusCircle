import CircleBrowser from '../components/CircleBrowser';

const JoinableCircles = () => (
  <CircleBrowser
    endpoint="/api/circles/joinable"
    joined={false}
    title="Discover"
    subtitle="Circles you can join: public ones, plus private ones started by people you follow."
    emptyText="You're in every public circle. Start a new one."
  />
);

export default JoinableCircles;
