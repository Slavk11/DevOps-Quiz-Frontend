import React from "react";
import { storiesOf } from "@storybook/react";
import { action } from "@storybook/addon-actions";
import "../../css/main.sass";
import QuizQuestion from './QuizQuestion';

storiesOf('QuizQuestion', module)
    .add('тест дефолт',()=>{
        return <QuizQuestion subTitle={"Выберите наиболее подходящий вариант"}>Как давно вы были в отпуске?</QuizQuestion>
    })
    .add('тест длинный текст',()=>{
        return <QuizQuestion>Что есть ответ на главный вопрос вселенной и всех времен?</QuizQuestion>
    })

