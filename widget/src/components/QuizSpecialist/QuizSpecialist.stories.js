import React from "react";
import { storiesOf } from "@storybook/react";
import "../../css/main.sass";
import QuizSpecialist from "./QuizSpecialist";

storiesOf("Специалист", module).add("тест", () => {
    return (
        <div className="quiz__container row">
            <QuizSpecialist
                discountValue={"22%"}
                discountTitle={"Ваша скидка"}
                discountDesc={"Скидка растет с каждым ответом"}
                image={require("../../img/avatar.jpg")}
                name={"Лягух"}
                role={"Мегаспец"}
                description={
                    "Я специализируюсь на турах, подскажу и дам скидку"
                }
            />
        </div>
    );
});
