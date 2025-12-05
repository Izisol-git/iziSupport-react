import {configureStore} from "@reduxjs/toolkit";


export const store = configureStore({
    reducer: {
        // auth: AuthReducer
    }

});


// RootState va AppDispatch tiplarini eksport qilamiz
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;