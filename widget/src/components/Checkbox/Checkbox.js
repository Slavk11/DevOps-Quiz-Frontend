/**
 * Контрол чекбокс
 */
import React from "react";
import cn from "classnames";
import ReactTooltip from "react-tooltip";
import noop from 'lodash/noop'

import { IS_TOUCH_DEVICE } from '../../tools/functions';

class Checkbox extends React.Component {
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
        if (this.wrapperRef && !this.wrapperRef.current.contains(event.target)) {
            this.setState({
                showMobileToolTipe: false
            });
        }
    };

    handleOnMouseEnter = show => {
        const current = this.toolTipRef.current;
        current.style.display = show ? "block" : "none";
    };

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
        const {
            children,
            value,
            onChange,
            onMouseOver,
            onMouseLeave,
            custom,
            hintAnswer,
            manyItems,
            hintImage
        } = this.props;
        const { showToolTip, showMobileToolTipe } = this.state;
        const id = _.uniqueId("checkbox_button_");
        const labelView = cn([
            "checker__wrapper",
            {
                "checker__wrapper-checked": value
            },
            { "custom_checkbox-label": manyItems }
        ]);

        return (
            <div
                className={`form-group ${value ? "active" : ""} checkbox-group ${custom ? "custom_checkbox" : ""} ${
                    hintAnswer ? "with-hint" : ""
                }`}
            >
                {showToolTip ? (
                    <div
                        className="d-flex align-items-center checkbox-group-content"
                        onClick={IS_TOUCH_DEVICE ? noop : this.handleOnClick}
                        onTouchEnd={IS_TOUCH_DEVICE ? this.handleOnClick : noop}
                        onTouchMove={IS_TOUCH_DEVICE ? this.handleOnTouchMove : noop}
                    >
                        <span className={cn('checkbox-custom', {["active"]: value})} />
                        <span className="label label-custom"> {children}</span>
                        <ReactTooltip
                            place="bottom"
                            effect="solid"
                            textColor="#000000"
                            backgroundColor="#F6F6F6"
                            arrowColor="#F6F6F6"
                        />
                    </div>
                ) : (
                    <div
                        className="checker__wrapper"
                        onClick={IS_TOUCH_DEVICE ? noop : this.handleOnClick}
                        onTouchEnd={IS_TOUCH_DEVICE ? this.handleOnClick : noop}
                    >
                        <span className={cn('checkbox-custom', {["active"]: value})} />
                        <span className="label label-custom"> {children}</span>
                    </div>
                )}
                {hintAnswer && (
                    <div className="mobile-answer-tooltip" data-tip={hintAnswer} data-scroll-hide={true}>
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

module.exports = Checkbox;
