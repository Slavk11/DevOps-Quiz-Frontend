import React from "react";
import { storiesOf } from "@storybook/react";
import { action } from "@storybook/addon-actions";
import "../../css/main.sass";
import QuizTitle from './QuizTitle';

storiesOf('QuizTitle', module)
    .add('тест дефолт',()=>{
        return <QuizTitle>Узнайте, готовы ли Вы для путешествия </QuizTitle>
    })
    .add('тест длинный текст',()=>{
        return <QuizTitle>Узнайте, готовы ли вы к захвату вселенной</QuizTitle>
    })

