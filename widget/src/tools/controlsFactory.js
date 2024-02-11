/**
 * Гененрирует форму с контролами для вопроса
 */

import React, { Fragment } from "react";
import _ from "lodash";
import cn from "classnames";
import noop from 'lodash/noop'
import {
    QT_OPTION,
    QT_FILE,
    QT_NUMERIC,
    QT_OPTION_IMAGE,
    QT_TEXT,
    QF_ANSWER_TITLE,
    QF_ANSWERWS,
    QF_MULTIPLE,
    QF_TYPE,
    QF_REQUIRED,
    QF_MAX,
    QF_MIN,
    QF_UI_INPUT,
    QF_UNIT,
    QF_VALUE,
    QF_ANSWER_IMAGE,
    QF_IMAGE_PLACEMENT,
    IP_RIGHT_IMAGE,
    QF_TEXTAREA,
    QT_MOTIVATOR,
    RESIZE_SERVER,
    QF_ELEMENTS_COLOR,
    CUSTOM,
    VALUE_TRUE
} from "../constants/question";
import Checkbox from "../components/Checkbox/Checkbox";
import RadioButton from "../components/RadioButton/RadioButton";
import NumberInput from "../components/NumberInput/NumberInput";
import { Slide, Slider } from "../components/Slider/Slider";
import SelectFile from "../components/SelectFile/SelectFile";
import TextInput from "../components/TextInput/TextInput";
import Dropdown from "../components/DropdownOptions/DropdownOption";
import $ from "jquery";
import Button from "../components/Button/Button";

import { IS_TOUCH_DEVICE } from '../tools/functions';

class Factory {
    constructor(config, onChange, onHover, onLeave, data, question, countFile, uploadFile, removeFile, color) {
        if (_.has(config, QF_TYPE) && _.isFunction(this[config[QF_TYPE]])) {
            return this[config[QF_TYPE]](
                config,
                onChange,
                onHover,
                onLeave,
                color,
                data,
                question,
                countFile,
                uploadFile,
                removeFile
            );
        } else {
            return this.default(config);
        }
    }

    default() {
        return <div className="form-group">Неизвестный тип вопроса</div>;
    }

    /**
     * Набор чекбоксов или радиобатонов тип котрола QT_OPTION
     * @param config
     * @param onChange
     * @returns {Array}
     */
    [QT_OPTION](config, onChange, onHover, onLeave, color) {
        let out = [];
        const Control = config[QF_MULTIPLE] ? Checkbox : RadioButton;
        const groupID = _.uniqueId("quiz_rb_gr_");
        const styles = cn([`quiz-form__${config[QF_MULTIPLE] ? "checkbox" : "radio"}`, "d-flex", "flex-column"]);

        const onChangeHandler = (id, value) => {
            if (_.isFunction(onChange)) {
                onChange(id, value);
            }
        };

        let questionWithCustom = false;

        config[QF_ANSWERWS].map((item, index) => {
            const answer = _.find(config[QF_VALUE], { id: index });

            if (item[CUSTOM]) {
                questionWithCustom = true;

                if (config[QF_MULTIPLE]) {
                    let checked = {
                        id: -1,
                        value: false
                    };
                    if (!_.isUndefined(config[QF_VALUE])) {
                        config[QF_VALUE].map(val => {
                            if (val && answer) {
                                if (val.id === answer.id) {
                                    checked = val;
                                }
                            }
                        });
                    }

                    const props = {
                        custom: true,
                        required: item[QF_REQUIRED],
                        key: `qc_TEXT_${index}`,
                        value:
                            checked.value &&
                            checked.value !== true &&
                            checked.value !== VALUE_TRUE &&
                            checked.id === index
                                ? checked.value
                                : "",
                        title: item[QF_ANSWER_TITLE],
                        onChange: e => {
                            if (e.length <= 0) {
                                e = true;
                            }
                            onChange(index, e);
                        },
                        textarea: item[QF_TEXTAREA] || false,
                        onFocusExtended: e => {
                            if (e.target.value.length <= 0) {
                                e.target.value = true;
                            }
                            onChange(index, e.target.value);
                        },
                        selected: checked.value && checked.value && checked.id === index ? checked.value : false,
                        multiple: config[QF_MULTIPLE],
                        manyItems: config[QF_ANSWERWS].length > 4
                    };

                    const controlProps = {
                        custom: true,
                        key: `qc_TEXT_CONTROL_${index}`,
                        onChange: _.partial(onChangeHandler, index),
                        value: checked.value && checked.id === index ? checked.value : null,
                        manyItems: config[QF_ANSWERWS].length > 4
                    };

                    out.push(
                        <div className="custom_block checkbox-with-input" key={`CUSTOM_TYPE_${index}`}>
                            <Control {...controlProps}>
                                <TextInput {...props} />
                            </Control>
                        </div>
                    );
                } else {
                    const props = {
                        required: item[QF_REQUIRED],
                        key: `qc_TEXT_${index}`,
                        value:
                            !_.isUndefined(config[QF_VALUE]) &&
                            config[QF_VALUE].length &&
                            config[QF_VALUE][0].value !== true &&
                            config[QF_VALUE][0].value !== VALUE_TRUE &&
                            config[QF_VALUE][0].id === index
                                ? config[QF_VALUE][0].value
                                : "",
                        title: item[QF_ANSWER_TITLE],
                        onChange: e => {
                            if (e.length <= 0) {
                                e = true;
                            }
                            onChange(index, e);
                        },
                        textarea: item[QF_TEXTAREA] || false,
                        onFocusExtended: e => {
                            if (e.target.value.length <= 0) {
                                e.target.value = true;
                            }
                            onChange(index, e.target.value);
                        },
                        selected:
                            !_.isUndefined(config[QF_VALUE]) &&
                            config[QF_VALUE].length &&
                            config[QF_VALUE][0].value &&
                            config[QF_VALUE][0].id === index
                                ? config[QF_VALUE][0].value
                                : false,
                        multiple: config[QF_MULTIPLE],
                        manyItems: config[QF_ANSWERWS].length > 4
                    };

                    const controlProps = {
                        key: `qc_TEXT_CONTROL_${index}`,
                        onChange: _.partial(onChangeHandler, index),
                        value:
                            !_.isUndefined(config[QF_VALUE]) &&
                            config[QF_VALUE].length &&
                            config[QF_VALUE][0].id === index
                                ? config[QF_VALUE][0].value
                                : null,
                        manyItems: config[QF_ANSWERWS].length > 4
                    };

                    out.push(
                        <div className="custom_block switch-with-input" key={`CUSTOM_TYPE_${index}`}>
                            <div className="custom_block__switcher">
                                <Control {...controlProps}>
                                    <TextInput {...props} />
                                </Control>
                            </div>
                        </div>
                    );
                }
            } else {
                const props = {
                    required: item[QF_REQUIRED],
                    value: answer ? answer.value : null,
                    key: `qc_OPTION_${index}`,
                    onChange: _.partial(onChangeHandler, index),
                    onMouseOver: _.partial(onHover, index),
                    onMouseLeave: onLeave,
                    hintAnswer: item.answer_description,
                    hintImage: item.answer_image
                };
                if (!config[QF_MULTIPLE]) {
                    props["name"] = groupID;
                }
                out.push(<Control {...props}>{item[QF_ANSWER_TITLE]}</Control>);
            }
        });

        const key = questionWithCustom ? "option_questionWithCustom" : _.uniqueId("opt_");
        return (
            <Fragment>
                {!config.question_options_list && (
                    <form className={styles} key={key}>
                        {out.length > 4 ? <div className="row-answers-container">{out}</div> : out}
                    </form>
                )}
                {config.question_options_list && (
                    <Dropdown
                        isMulti={config[QF_MULTIPLE]}
                        color={color}
                        onChangeHandler={onChange}
                        currentSelected={config.value}
                        options={config[QF_ANSWERWS]}
                    />
                )}
            </Fragment>
        );
    }

    /**
     * Набор полей ввода чисел QT_NUMERIC
     * @param config
     * @param onChange
     * @returns {Array}
     */
    [QT_NUMERIC](config, onChange) {
        let out = [];
        const { backColor } = arguments[4];

        const onChangeHandler = (id, value) => {
            if (_.isFunction(onChange)) {
                onChange(id, value);
            }
        };

        config[QF_ANSWERWS].map((item, index) => {
            const answer = config[QF_VALUE] && config[QF_VALUE].length ? config[QF_VALUE][0].value : "";
            let props = {
                required: item[QF_REQUIRED],
                key: `qc_OPTION_${index}`,
                min: item[QF_MIN] || null,
                max: item[QF_MAX] || null,
                value: answer,
                unit: item[QF_UNIT] || null,
                title: null,
                range: item[QF_UI_INPUT] || null,
                onChange: _.partial(onChangeHandler, index),
                backColor
            };

            out.push(<NumberInput {...props} />);
        });

        return out;
    }

    /**
     * Переключатель варианток тока с картинками
     * @param config
     * @param onChange
     * @returns {*}
     */
    [QT_OPTION_IMAGE](config, onChange, onHover, onLeave, color, data, question) {
        if (config[QF_IMAGE_PLACEMENT] === IP_RIGHT_IMAGE) {
            return this[QT_OPTION](config, onChange, onHover, onLeave);
        }

        const onChangeHandler = (id, value) => {
            if (_.isFunction(onChange)) {
                onChange(id, value);
            }
        };
        return (
            <Slider wide={true} key={`swiper_${question}`}>
                {config[QF_ANSWERWS].map((item, index) => {
                    const answer = _.find(config[QF_VALUE], { id: index });
                    let props = {
                        key: `sl_key_${question}_${index}`,
                        title: item[QF_ANSWER_TITLE],
                        image: item[QF_ANSWER_IMAGE],
                        value: answer || null,
                        onChange: _.partial(onChangeHandler, index),
                        multiple: config[QF_MULTIPLE] || false,
                        onHover: _.partial(onHover, index),
                        onLeave: onLeave,
                        hintAnswer: item.answer_description,
                        hintImage: item.answer_image,
                        index: index
                    };
                    return <Slide {...props} />;
                })}
            </Slider>
        );
    }

    [QT_FILE](config, onChange, onHover, onLeave, color, percent, question, countFile, uploadFile, removeFile) {
        let out = [];

        const onChangeHandler = (id, event) => {
            console.log(id, "id");
            if (_.isFunction(onChange)) {
                onChange(id, event.target.files[0]);
            }
        };

        out = [
            <SelectFile
                key={`qz_FILE_${0}`}
                percent={!_.isUndefined(config[QF_VALUE]) && config[QF_VALUE].length <= 1 ? percent : null}
                file={!_.isUndefined(config[QF_VALUE]) && config[QF_VALUE].length ? config[QF_VALUE][0].value : null}
                config={config}
                index={0}
                removeFile={() => removeFile(0)}
                onChange={e => {
                    onChangeHandler(0, e);
                }}
                onDrop={e => {
                    onChangeHandler(0, e);
                }}
            />
        ];

        if (!_.isUndefined(config[QF_VALUE])) {
            for (let i = 1; i <= config[QF_VALUE].length; i++) {
                if (!_.isUndefined(config[QF_VALUE][i - 1][QF_VALUE].url) && i < 5) {
                    out.push(
                        <SelectFile
                            key={`qz_FILE_${i}`}
                            percent={config[QF_VALUE].length === i + 1 ? percent : null}
                            file={!_.isUndefined(config[QF_VALUE][i]) ? config[QF_VALUE][i].value : null}
                            config={config}
                            index={i}
                            removeFile={() => removeFile(i)}
                            onChange={e => {
                                onChangeHandler(i, e);
                            }}
                            onDrop={e => {
                                onChangeHandler(0, e);
                            }}
                        />
                    );
                }
            }
        }

        return <div className="quiz-form__file d-flex">{out}</div>;
    }

    [QT_TEXT](config, onChange) {
        let out = [];

        const onChangeHandler = (id, value) => {
            if (_.isFunction(onChange)) {
                onChange(id, value);
            }
        };

        config[QF_ANSWERWS].map((item, index) => {
            let props = {
                required: item[QF_REQUIRED],
                key: `qc_OPTION_${index}`,
                value: !_.isUndefined(config[QF_VALUE]) && config[QF_VALUE].length ? config[QF_VALUE][0].value : "",
                title: null,
                onChange: _.partial(onChangeHandler, index),
                textarea: config[QF_TEXTAREA] || false
            };

            out.push(<TextInput {...props} />);
        });

        return out;
    }

    [QT_MOTIVATOR](config, onChange, onNext, onPrev, color, d, question) {
        let isTouchMove = false
        const lastID = config[QF_VALUE] && config[QF_VALUE].length ? _.last(config[QF_VALUE])["id"] : -1;
        const onChangeHandler = (id, checked) => {
            if (_.isFunction(onChange) && !isTouchMove) {
                onChange(id, checked);
            }

            isTouchMove = false
        };

        const onNextHandler = (e) => {
            e.stopPropagation();
            e.preventDefault();

            if (_.isFunction(onNext) && !isTouchMove) {
                onNext();
            }

            isTouchMove = false
        };

        const onTouchMove = () => {
            if (!isTouchMove) {
                isTouchMove = true
            }
        }

        let out = config[QF_ANSWERWS].map((answer, index) => {
            const withImage = answer[QF_ANSWER_IMAGE];
            const checked = config[QF_VALUE] && config[QF_VALUE].length ? !!_.find(config[QF_VALUE], { id: index }) : false;
            const isLast = index === lastID;
            const isHasWithImage = !!withImage && typeof withImage === 'string'

            return (
                <div
                    className={`motivator-button ${isLast ? "active" : ""} ${
                        withImage ? "with-image" : "without-image"
                    }`}
                    key={`answer_${index}`}
                    onClick={IS_TOUCH_DEVICE ? noop : _.partial(onChangeHandler, index, !checked)}
                    onTouchEnd={IS_TOUCH_DEVICE ? _.partial(onChangeHandler, index, !checked) : noop}
                    onTouchMove={IS_TOUCH_DEVICE ? onTouchMove : noop}
                >
                    <div className="label">
                        {isHasWithImage && !_.isEmpty(withImage) ? (
                            <span>
                                <img src={`${RESIZE_SERVER}/600,fit/${withImage.replace("s3-eu-west-2.amazonaws.com", "storage.yandexcloud.net")}`} />
                                <br />
                                <span>{answer[QF_ANSWER_TITLE]}</span>
                                {checked && <span className="workplace__checker" />}
                            </span>
                        ) : (
                            <Fragment>
                                <span>{answer[QF_ANSWER_TITLE]}</span>
                                {checked && <span className="workplace__checker" />}
                            </Fragment>
                        )}
                        {isLast
                            ? (
                                <button
                                    onClick={IS_TOUCH_DEVICE ? noop : onNextHandler}
                                    onTouchEnd={IS_TOUCH_DEVICE ? onNextHandler : noop}
                                    onTouchMove={IS_TOUCH_DEVICE ? onTouchMove : noop}
                                >
                                    {__l("Далее")}
                                </button>
                            )
                            : null
                        }
                    </div>
                </div>
            );
        });

        if (question > 0) {
            out.push(
                <div
                    className="motivator-button step-back"
                    key={"answer_btn_next"}
                    onClick={IS_TOUCH_DEVICE ? noop : onPrev}
                    onTouchEnd={IS_TOUCH_DEVICE ? onPrev : noop}
                    onTouchMove={IS_TOUCH_DEVICE ? onTouchMove : noop}
                >
                    <label>
                        <div>{__l("Назад")}</div>
                    </label>
                </div>
            );
        }

        return out;
    }
}

export default Factory;
