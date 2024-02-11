import React from "react";
import { render } from "react-dom";
import { Provider } from "react-redux";
import Container from "./components/MainContainer/MainContaner";
import configureStore from "./store/configStore";
import { addGoogleMetrika } from "./tools/functions";
import "./css/main.sass";
import "loaders.css/loaders.css";
import locale from "./locale/Locale";
import 'animate.css';

window.addEventListener('message', (e) => {
    const { type, data = {} } = e.data
    const { google_metrika: googleMetrika } = data

    if (type === 'ADD_GOOGLE_METRIKA') {
        addGoogleMetrika(googleMetrika)
    }
})

const store = configureStore();

const App = () => {
    window["__l"] = locale;

    return (
        <Provider store={store}>
            <Container />
        </Provider>
    );
};

render(<App />, document.body);
