/**
 *  Контейнер для анимации
 */
import React from "react";
import { CSSTransitionGroup } from "react-transition-group";

const AnimationContainer = ({ children }) => 
    (<CSSTransitionGroup
        component={"div"}
        transitionName="fade"
        transitionAppear={true}
        transitionAppearTimeout={1500}
        transitionEnterTimeout={1500}
        transitionLeaveTimeout={1300}
    >
        {children}
    </CSSTransitionGroup>);

export default AnimationContainer;
