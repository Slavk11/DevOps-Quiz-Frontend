import React from "react";
import { storiesOf } from "@storybook/react";
import { action } from "@storybook/addon-actions";
import "../../css/main.sass";
import { Slider, Slide } from "./Slider";
import _ from "lodash";

const slides = [
    {
        title: "Вот так!",
        image: require("../../img/workplace_1.jpg")
    },
    {
        title: "Или так?",
        image: require("../../img/workplace_2.jpg")
    },
    {
        title: "Возможно, так...",
        image: require("../../img/workplace_3.jpg")
    },
    {
        title: "Неужели вот так?!",
        image: require("../../img/workplace_2.jpg")
    }
];

storiesOf("Слайдер", module).add("тест", () => {
    return (
        <Slider>
            {_.map(slides, slide => {
                return (
                    <Slide
                        key={_.uniqueId("sl_key_")}
                        title={slide.title}
                        image={slide.image}
                        onChange={action('checked')}
                    />
                );
            })}
        </Slider>
    );
});
