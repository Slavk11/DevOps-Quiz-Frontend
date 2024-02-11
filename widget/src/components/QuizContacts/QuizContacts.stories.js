import React from "react";
import { storiesOf } from "@storybook/react";
import "../../css/main.sass";
import QuizContacts from "./QuizContacts";
import QuizContaner from "../QuizContainer/QuizContaner";
import Container from "../MainContainer/Container";

const contacts = [
    ["name", "required"],
    ["phone", true],
    ["email", "required"],
    ["whatsapp", false],
    ["telegram", true],
    ["viber", true],
    ["skype", true]
];

storiesOf("Форма контактов", module).add("тест", () => {
    return (
        <Container>
            <div className="quiz__container row">
                <QuizContaner
                    width={12}
                    title={"Узнайте, готовы ли Вы для путешествия"}
                    question={"Мы вычисляем результаты..."}
                    subTitle={"Введите контакты, чтобы увидеть результаты теста"}
                >
                    <QuizContacts contacts={contacts} />
                </QuizContaner>
            </div>
        </Container>
    );
});
