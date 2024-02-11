import React from "react";
import { storiesOf } from "@storybook/react";
import { action } from "@storybook/addon-actions";
import "../../css/main.sass";
import QuizContaner from "./QuizContaner";
import QuizSpecialist from "../QuizSpecialist/QuizSpecialist";
import Container from "../MainContainer/Container";
import QuizHint from "../QuizHint/QuizHint";
import controlsFactory from "../../tools/controlsFactory";

const qCofig = {
    "question_title": "Укажите Вашу специальность",
    "question_kind": "text",
    "answers": [
        {
            "answer_description": "",
            "required": true
        }
    ]
};

storiesOf("Контейнер вопроса", module).add("тест", () => {
    return (
        <Container>
            <div className="quiz__container row">
                <QuizContaner
                    width={9}
                    title={"Узнайте, готовы ли Вы для путешествия"}
                    question={qCofig["question_title"]}
                    subTitle={qCofig["question_description"]}
                >
                    {new controlsFactory(qCofig, (id, state)=> action("changed")(id,state))}
                </QuizContaner>
                {/* <QuizHint
                    width={4}
                    text={
                        "От этого зависит направление Вашего отпуска: на Колыму или Майами"
                    }
                    image={require("../../img/hint-image.jpg")}
                /> */}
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
        </Container>
    );
});
