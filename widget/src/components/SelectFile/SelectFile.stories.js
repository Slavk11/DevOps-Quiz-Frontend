import React from "react";
import { storiesOf } from "@storybook/react";
import { State, Store } from "@sambego/storybook-state";
import { action } from "@storybook/addon-actions";
import "../../css/main.sass";
import SelectFile from "./SelectFile";

const syntaticAction = action("changed");

const store = new Store({
    file: null,
    onChange: function(event) {
        if (event.target) {
            syntaticAction(event.target.files);
            store.set({
                file: event.target.files
            });
        }
    }
});

storiesOf("SelectFile", module).add("выбор файла", () => {
    return (
        <div className="quiz-form__file d-flex flex-column">
            <State store={store}>
                <SelectFile />
            </State>
        </div>
    );
});
