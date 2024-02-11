import React, { Fragment, Component } from 'react';
import Select from 'react-select';
import _ from "lodash";
import { IS_TOUCH_DEVICE } from '../../tools/functions';

class Dropdown extends Component {
    constructor(props) {
        super(props)

        this.state = {
            extendedOptions: this.props.options,
            selectedValues: [],
        }

    }
    componentDidMount() {
        const { options, currentSelected } = this.props;
        if (currentSelected) {
            let selectedValues = options.filter((item, index) => currentSelected.find(item => item.id === index) && index === currentSelected.find(item => item.id === index).id);
            selectedValues = selectedValues.map((item, index) => ({
                ...item,
                index,
                label: item.answer_title,
                value: item.answer_title
            }))
            this.setState({ selectedValues });
        }

        const extOptions = options.map((item, index) => ({
            ...item,
            index,
            label: item.answer_title,
            value: item.answer_title
        }));
        this.setState({ extendedOptions: extOptions });
    }

    render() {
        const { onChangeHandler, isMulti, color } = this.props;
        const { extendedOptions, selectedValues } = this.state;
        const customStyles = {
            multiValue: (styles) => {
                return { ...styles, backgroundColor: `${color.backColor}`, color: `${color.fontColor}`, borderRadius: '6px' };
            },
            multiValueLabel: (styles) => {
                return { ...styles, color: `${color.fontColor}`, paddingLeft: '15px', paddingRight: '10px', paddingTop: '3px', paddingBottom: '3px' }
            }
        }

        const onSelectHandler = (option, action) => {
            const { selectedValues, extendedOptions } = this.state;
            const { isMulti } = this.props;
            if (action.action === 'select-option') {
                if (!isMulti) {
                    onChangeHandler(option.index, option.value);
                    this.setState({ selectedValues: [...selectedValues, option.value] })
                } else {
                    onChangeHandler(option[option.length - 1].index, option[option.length - 1].value);
                    this.setState({ selectedValues: [...selectedValues, option[option.length - 1]] });
                }
            } else if (action.action === 'remove-value') {
                const itemRemoved = extendedOptions.find((item) => item.value === action.removedValue.value);
                const indexRemoved = selectedValues.findIndex((item) => item.value === action.removedValue.value);
                onChangeHandler(itemRemoved.index, itemRemoved.value);
                let newArr = selectedValues.slice(0);
                newArr.splice(indexRemoved, 1);
                this.setState({ selectedValues: newArr });
            }
        };
        return (
            <div className="select-option">
                <Select
                    value={selectedValues}
                    placeholder={__l("Выберите из списка")}
                    styles={customStyles}
                    isMulti={isMulti}
                    closeMenuOnSelect={!isMulti}
                    onChange={(option, action) => onSelectHandler(option, action)}
                    options={extendedOptions}
                    isSearchable={!IS_TOUCH_DEVICE}
                />
            </div>
        )
    }
}

export default Dropdown;
