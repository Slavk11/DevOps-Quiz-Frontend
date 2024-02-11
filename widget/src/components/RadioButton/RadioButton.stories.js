import React from "react";
import { storiesOf } from "@storybook/react";
import { action } from "@storybook/addon-actions";
import "../../css/main.sass";
import RadioButton from "./RadioButton";

storiesOf('RadioButton',module)
    .add('тест', ()=>{
        return <div>
            <RadioButton name="group_1" value={1} onChange={action('changed')}>Варинат 1</RadioButton>
            <RadioButton name="group_1" value={2} onChange={action('changed')}>Варинат 2</RadioButton>
            <RadioButton name="group_1" value={3} onChange={action('changed')}>Варинат 3 с очень длинным названием</RadioButton>
        </div>
    })
