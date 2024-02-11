/**
 * Контрол радиобатон
 */

import React from "react";
import _ from "lodash";
import ReactTooltip from "react-tooltip";
import noop from 'lodash/noop'

import { IS_TOUCH_DEVICE } from '../../tools/functions';

class RadioButton extends React.Component {
    constructor(props) {
        super(props);

        this.state = {
            showToolTip: true,
            showMobileToolTipe: false,
            isTouchMove: false,
        };
        this.wrapperRef = React.createRef();
        this.toolTipRef = React.createRef();
    }

    handleClickToolTip = () => {
        this.setState(prevState => {
            return {
                showMobileToolTipe: !prevState.showMobileToolTipe
            };
        });
    };

    handleClickOutside = event => {
        if (this.wrapperRef && this.wrapperRef.current && !this.wrapperRef.current.contains(event.target)) {
            this.setState({
                showMobileToolTipe: false
            });
        }
    };

    handleResize = () => {
        const windowInnerWidth = window.innerWidth;
        if (this.state.showToolTip && windowInnerWidth <= 767) {
            this.setState({ showToolTip: false });
        } else if (!this.state.showToolTip && windowInnerWidth > 767) {
            this.setState({ showToolTip: true });
        }
    };

    handleOnMouseEnter = show => {
        const current = this.toolTipRef.current;
        current.style.display = show ? "block" : "none";
    };

    componentDidMount() {
        document.addEventListener("click", this.handleClickOutside);
        const windowInnerWidth = window.innerWidth;
        if (windowInnerWidth <= 767) {
            this.setState({ showToolTip: false });
        } else if (windowInnerWidth > 767) {
            this.setState({ showToolTip: true });
        }
        window.addEventListener("resize", this.handleResize);
    }

    componentWillUnmount() {
        document.removeEventListener("click", this.handleClickOutside);
        window.removeEventListener("resize", this.handleResize);
    }

    handleOnClick = (e) => {
        const { value, onChange } = this.props
        const { isTouchMove} = this.state
        const { target } = e
        const { tagName, value: targetValue } = target

        if (!isTouchMove) {
            tagName === 'INPUT'
                ? onChange(targetValue.length ? targetValue : true)
                : onChange(!value)
        }

        this.setState({ isTouchMove: false })
    }

    handleOnTouchMove = () => {
        const { isTouchMove} = this.state

        if (!isTouchMove) {
            this.setState({ isTouchMove: true })
        }
    }

    render() {
        const { children, name, value, onChange, hintAnswer, manyItems } = this.props;
        const id = _.uniqueId("radio_button_");

        const isMobile = document.querySelector("html").offsetWidth < 867;

        return (
            <div
                className={`form-group ${value ? "active" : ""} radio-group ${hintAnswer ? "with-hint" : ""}`}
                style={{ cursor: "pointer", display: "flex", justifyContent: "space-between" }}
            >
                <div
                    className={`d-flex align-items-center radio-group-content ${manyItems ? "custom_checkbox-label" : ""}`}
                    onClick={IS_TOUCH_DEVICE ? noop : this.handleOnClick}
                    onTouchEnd={IS_TOUCH_DEVICE ? this.handleOnClick : noop}
                    onTouchMove={IS_TOUCH_DEVICE ? this.handleOnTouchMove : noop}
                >
                    <input
                        name={name}
                        type="radio"
                        id={id}
                        checked={value || ""}
                        value={value || ""}
                        onChange={onChange}
                    />
                    <p className="radio__description">{children}</p>

                    <ReactTooltip
                        place="bottom"
                        effect="solid"
                        textColor="#000000"
                        backgroundColor="#F6F6F6"
                        arrowColor="#F6F6F6"
                        event={isMobile && "click hover"}
                        scrollHide
                    />
                </div>
                {hintAnswer && (
                    <div
                        className="mobile-answer-tooltip"
                        data-tip={hintAnswer}
                        onClick={() =>
                            this.setState(state => ({
                                showToolTip: !state.showToolTip
                            }))
                        }
                        onFocus={() => console.log("focus")}
                        onBlur={() => console.log("blur")}
                    >
                        <div className="mobile-answer-tooltip-icon" ref={this.wrapperRef}>
                            <img src={require("../../img/info.svg")} />
                        </div>
                    </div>
                )}
                <div className="mobile-answer-tooltip-text" data-tip={hintAnswer} />
            </div>
        );
    }
}

export default RadioButton;
