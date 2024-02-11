import React from "react";
import { storiesOf } from "@storybook/react";
import { action } from "@storybook/addon-actions";
import Button from "./Button";
import "../../css/main.sass";

storiesOf("Button", module)
    .add("с текстом", () => {
        return (
            <div>
                <Button onClick={action("clicked")}>Супер кнопка</Button>
                <br />
                <Button onClick={action("clicked")}>
                    Супер кнопка c длинным текстом
                </Button>
                <br />
                <Button onClick={action("clicked")} disabled="disabled">
                    Задизейбленная кнопка
                </Button>
                <br />
                <Button onClick={action("clicked")} direction="next">
                    → Далее
                </Button>
                <br />
                <Button onClick={action("clicked")} direction="prev">
                    ← Назад
                </Button>
            </div>
        );
    })
    .add("Иконки FontAwesome и Emoji", () => {
        return (
            <div>
                <Button onClick={action("clicked")} direction="prev">
                    <i className="fas fa-angle-left" /> Назад
                </Button>
                <Button onClick={action("clicked")} direction="next">
                    <i className="fas fa-angle-right" /> Далее
                </Button>
                <Button onClick={action("clicked")}>
                    <i className="fab fa-apple" />
                </Button>
                <Button onClick={action("clicked")} disabled="disabled">
                    <i className="fab fa-apple" />
                </Button>
                <Button onClick={action("clicked")}>
                    <span role="img">💀💀💀💀</span>
                </Button>
            </div>
        );
    });
