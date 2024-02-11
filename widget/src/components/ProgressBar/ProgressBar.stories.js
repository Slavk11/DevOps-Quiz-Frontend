import React from "react";
import { storiesOf } from "@storybook/react";
import "../../css/main.sass";
import _ from "lodash";
import ProgressBar from "./ProgressBar";

storiesOf("ProgressBar", module).add("тест", () => {
    return (
        <div>
            {_.range(5).map(() => {
                const total = _.random(2, 10);
                return (
                    <ProgressBar total={total} current={_.random(1, total)} />
                );
            })}
            <ProgressBar total={5} current={0} />
        </div>
    );
});
