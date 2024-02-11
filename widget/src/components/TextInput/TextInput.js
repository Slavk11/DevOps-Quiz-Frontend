/**
 * Контрол ввода текста
 */

import React from "react";
import _ from "lodash";
import $ from "jquery";
import cn from "classnames";

const TextInput = ({
    value,
    title,
    required,
    onChange,
    textarea,
    onFocusExtended,
    custom,
    selected,
    multiple,
    manyItems
}) => {
    const inputID = _.uniqueId("text_input_");

    const onChangeHandler = event => {
        const value = $(event.currentTarget).val();

        if (_.isFunction(onChange)) {
            onChange(value);
        }
    };
    const switcherCustomText = multiple ? custom && !selected : (!value && custom) || !selected;

    const classes = cn([
        { "custom_checkbox-input textarea_input": true },
        { custom_checkbox_multiple: multiple && !manyItems },
        { custom_checkbox_radio: !multiple },
        { "custom_checkbox-input-disable": switcherCustomText && custom },
        { "custom_checkbox-many": manyItems && multiple },
        { "extra-field": custom },
        { "single-field": !custom },
        { "custom_checkbox-many-less": manyItems && multiple && window.innerWidth <= 767 }
    ]);

    const control = textarea ? (
        <textarea
            className={classes}
            id={inputID}
            value={value || ""}
            placeholder={title || `${__l("Введите")}...`}
            onFocus={onFocusExtended && onFocusExtended}
            // onBlur={onBlur}
            onChange={onChangeHandler}
            required={required || null}
        >
            {value}
        </textarea>
    ) : (
        <input
            className={classes}
            id={inputID}
            value={value || ""}
            placeholder={title || `${__l("Введите")}...`}
            onFocus={onFocusExtended && onFocusExtended}
            // onBlur={onBlur}
            onChange={onChangeHandler}
            required={required || null}
        />
    );

    return (
        <div className={`quiz-form__salary d-flex flex-column ${custom ? "custom_checkbox-block" : ""}`}>
            <label htmlFor={inputID}>{control}</label>
        </div>
    );
};

export default TextInput;
