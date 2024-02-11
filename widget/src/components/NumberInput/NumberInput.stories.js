import React from "react";
import { storiesOf } from "@storybook/react";
import { State, Store } from "@sambego/storybook-state";
import { action } from "@storybook/addon-actions";
import "../../css/main.sass";
import NumberInput from "./NumberInput";

const syntaticAction = action("changed");

const store = new Store({
    min: 1,
    max: 10,
    value: 6,
    unit: "этаж",
    title: "Зарплата",
    range: true,
    onChange: function(value) {
        store.set({
            value: value
        });
        syntaticAction(value);
    }
});

storiesOf("NumberInput", module)
    .add("дефолт", () => {
        return <NumberInput min={1} max={10} unit={"этаж"} title={"Зарплата"} />;
    })
    .add("range", () => {
        return (
            <State store={store}><NumberInput /></State>
        );
    });
