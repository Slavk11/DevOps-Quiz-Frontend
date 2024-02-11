import React from "react";
import { storiesOf } from "@storybook/react";
import { State, Store } from "@sambego/storybook-state";
import { action } from "@storybook/addon-actions";
import "../../css/main.sass";
import Checkbox from "./Checkbox";

const syntaticAction = action("changed");

const store = new Store({
    checked: true,
    onChange: function() {
        store.set({
            checked: !store.get("checked")
        });
        syntaticAction.apply(this, arguments);
    }
});

storiesOf("Checkbox", module).add("тест", () => {
    return (
        <div className="quiz-form__checkbox d-flex">
            <State store={store}>
                <Checkbox>Вариант 1</Checkbox>
            </State>
        </div>
    );
});
