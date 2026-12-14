import { combineReducers, configureStore } from "@reduxjs/toolkit";
import AuthReducer from "../redux/Authentication/AuthSlice"






const rootReducer=combineReducers({
    authAdmin:AuthReducer,

})

const store=configureStore({
    reducer:rootReducer
})

export default store