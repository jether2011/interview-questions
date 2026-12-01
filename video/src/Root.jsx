import {Composition} from 'remotion';
import {FoodDeliveryVisualLesson} from './FoodDeliveryVisualLesson.jsx';
import {ScenarioRecap, scenarioRecapFrames} from './ScenarioRecap.jsx';
import scenes from '../../data/system-design-scenes.json';

/**
 * Every scenario in the canonical catalog gets a recap composition automatically:
 * id `ScenarioRecap-<id>`, driven purely by its JSON geometry. Rendering one is
 * `npx remotion render src/index.js ScenarioRecap-<id> output/<id>.mp4`.
 */
const scenario = (id) => scenes.scenarios.find((s) => s.id === id);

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
      {scenes.scenarios
        .filter((sc) => sc.nodes?.length && sc.steps?.length)
        .map((sc) => (
          <Composition
            key={sc.id}
            id={`ScenarioRecap-${sc.id}`}
            component={ScenarioRecap}
            durationInFrames={scenarioRecapFrames(sc)}
            fps={30}
            width={1280}
            height={720}
            defaultProps={{scenario: sc}}
          />
        ))}
    </>
  );
};
