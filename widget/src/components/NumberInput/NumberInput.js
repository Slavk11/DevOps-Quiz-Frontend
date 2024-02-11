/**
 * Контролл воода числа
 */

import React from "react";
import _, { isArray } from "lodash";
import $ from "jquery";
import { Range, getTrackBackground } from "react-range";

class NumberInput extends React.Component {
    constructor(props) {
        super(props);

        this.state = {
            inputValue: this.props.value
        };

        this.salaryID = _.uniqueId("number_input_salary_");
        this.salaryForm = _.uniqueId("number_input_salary_form_");
        this.rangeID = _.uniqueId("number_input_range_");
    }

    onChangeHandler = (arg, currentVal) => {
        let inLimit = true;
        const value = !currentVal && arg ? (isArray(arg) ? arg : $(arg.currentTarget).val()) : currentVal;
        const newValue = value.toString();
        const { onChange, min, max } = this.props;

        if (min !== null && max !== null) {
            if (Number.isInteger(+value) && +value !== 0 && (+value < +min || +value > max)) {
                return;
            }
        }

        if (!_.isEmpty(newValue)) {
            $("form#" + this.salaryForm)[0].reportValidity();
        }

        if (_.isFunction(onChange) && inLimit) {
            onChange(newValue);
        }
    };

    increment = () => {
        let { inputValue } = this.state;
        inputValue = parseInt(inputValue);
        this.onChangeHandler(null, (inputValue += 1));
        this.setState({ inputValue: (inputValue += 1) });
    };

    decrement = () => {
        this.setState(
            state => (
                {
                    inputValue: (state.inputValue -= 1)
                },
                () => {
                    this.onChangeHandler(null, (inputValue -= 1));
                }
            )
        );
    };

    componentWillMount() {
        let { value, range, max, min } = this.props;

        if (range && max && min && !value) {
            value = parseInt(min) + Math.round((max - min) / 2);
        }

        value = +value < +min ? min : +value > max ? max : value;

        value && this.setState({ inputValue: value.toString() });
    }

    componentDidUpdate(prevProps) {
        const { value } = this.props;

        value !== prevProps.value && this.setState({ inputValue: value });
    }

    render() {
        let { min, max, unit, range, title, required, backColor } = this.props;
        const { inputValue } = this.state;

        if (!max || !min) {
            range = false;
        }

        return (
            <div className="quiz-form__salary-content">
                <form id={this.salaryForm} className="quiz-form__salary d-flex range-picker">
                    <label htmlFor={this.salaryID} className={`range-count ${!range ? "without-slider" : ""}`}>
                        <div className="range-count-box">
                            <button
                                onClick={() => {
                                    if (+inputValue <= +min || 0) {
                                        return;
                                    }
                                    this.decrement();
                                }}
                                type="button"
                                className="range-count-btn"
                            >
                                -
                            </button>
                            <input
                                id={this.salaryID}
                                min={min}
                                max={max}
                                step="1"
                                value={inputValue}
                                type="number"
                                placeholder={title || __l("Введите число")}
                                onChange={this.onChangeHandler}
                                required={required || null}
                                className="range-count-input"
                            />
                            <button
                                onClick={() => {
                                    if (+inputValue >= +max && Number.isInteger(max)) {
                                        return;
                                    }
                                    this.increment();
                                }}
                                type="button"
                                className="range-count-btn"
                            >
                                +
                            </button>
                        </div>
                        {unit && <span>{unit}</span>}
                    </label>
                    {range && (
                        <Range
                            step={1}
                            min={+min}
                            max={+max}
                            values={[+inputValue > +max ? +max : +inputValue < +min ? +min : inputValue]}
                            onChange={this.onChangeHandler}
                            renderTrack={({ props, children }) => (
                                <div
                                    {...props}
                                    style={{
                                        ...props.style,
                                        height: "8px",
                                        width: "calc(100% - 30px)",
                                        borderRadius: "4px",
                                        margin: "0 15px",
                                        background: getTrackBackground({
                                            values: [
                                                +inputValue > +max ? +max : +inputValue < +min ? +min : inputValue
                                            ],
                                            colors: [backColor, "#D8D8D8"],
                                            min,
                                            max
                                        })
                                    }}
                                >
                                    {children}
                                </div>
                            )}
                            renderThumb={({ props }) => (
                                <div
                                    {...props}
                                    style={{
                                        ...props.style,
                                        height: "36px",
                                        width: "36px",
                                        backgroundColor: "#FFFFFF",
                                        border: "1px solid #E6E6E6",
                                        borderRadius: "100%",
                                        boxShadow: "0px 0px 12px rgba(202, 202, 202, 0.5)",
                                        outlineStyle: "none",
                                        cursor: "pointer"
                                    }}
                                />
                            )}
                        />
                    )}
                </form>
                {min &&
                    max &&
                    range && (
                        <div className="quiz-form__salary-min-max">
                            <span>{`${min} ${unit || ""}`}</span>
                            <span>{`${max} ${unit || ""}`}</span>
                        </div>
                    )}
            </div>
        );
    }
}

module.exports = NumberInput;
