import { createStore, applyMiddleware } from "redux";
import rootReduser from "../reducers/App";
import thunk from "redux-thunk";

export default function configureStore(initialState) {
    return createStore(rootReduser, initialState, applyMiddleware(thunk));
}
