import React from "react";
import { storiesOf } from "@storybook/react";
import "../css/main.sass";
import QuizContaner from "./QuizContainer/QuizContaner";
import Container from "./MainContainer/MainContaner";

storiesOf("Результат", module).add("тест", () => {
    return (
        <Container>
            <div className="quiz__container row">
                <QuizContaner
                    width={12}
                    title={"Узнайте, готовы ли Вы для путешествия"}
                    question={"Спасибо за ваши ответы"}
                >
                    <p>{"Расчет стоимости: {RESULT} рублей."}</p>
                    <p>
                        {
                            "В знак благодарности за потраченное время дарим скидку{DISCOUNT}% !"
                        }
                    </p>
                    <div className="semi-vh" />
                </QuizContaner>
            </div>
        </Container>
    );
});
