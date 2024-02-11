import React from "react";
import { storiesOf } from "@storybook/react";
import { action } from "@storybook/addon-actions";
import "../../css/main.sass";
import Cover from "./Cover";
import image from '../../img/background.jpg';

storiesOf("Обложка", module).add("тест", () => {
    return (
        <Cover
            title={"Готовы ли вы к отпуску?"}
            subTitle={"Пройдите тест и узнайте"}
            buttonTitle={"Пройти тест"}
            onClick={action("clocked")}
            background={image}
        />
    );
});
