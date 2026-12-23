import React from "react";
import { Composition, registerRoot } from "remotion";
import { Short, SHORT_FRAMES } from "./zen8/Short";
const Root: React.FC = () => <Composition id="Short" component={Short} durationInFrames={SHORT_FRAMES} fps={30} width={720} height={1280} />;
registerRoot(Root);
