import {Composition} from 'remotion';
import {FoodDeliveryVisualLesson} from './FoodDeliveryVisualLesson.jsx';
import {ScenarioRecap, scenarioRecapFrames} from './ScenarioRecap.jsx';
import scenes from '../../data/system-design-scenes.json';

const scenario = (id) => scenes.scenarios.find((s) => s.id === id);
const scalingPath = scenario('scaling-path');

export const Root = () => {
  return (
    <>
      <Composition
        id="FoodDeliveryVisualLesson"
        component={FoodDeliveryVisualLesson}
        durationInFrames={360}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="ScenarioRecap-scaling-path"
        component={ScenarioRecap}
        durationInFrames={scenarioRecapFrames(scalingPath)}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{scenario: scalingPath}}
      />
    </>
  );
};
