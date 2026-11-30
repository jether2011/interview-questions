import {Composition} from 'remotion';
import {FoodDeliveryVisualLesson} from './FoodDeliveryVisualLesson.jsx';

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
    </>
  );
};
