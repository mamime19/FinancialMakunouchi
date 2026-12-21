import * as React from "react";

import human1 from "./../images/human1.png"

import reset from "./../css/reset.css"
import base from "./../css/base.css"
import module from "./../css/module.css"

import Userinfo from "../atoms/Userinfo"


import { Button } from "@mui/material";


const Payment = ({ name, kingaku, message, onPayment }) => {
    return (
        <div className="full-page">
            <div className="address-title-position">
                <div className="transfer-title-position">
                    <p className="transfer-title-font">送金先</p>
                </div>
            </div>
            <div className="transfer-title-position">
                <Userinfo name={name} />
            </div>
            <div className="transfer-title-position">
                <p className="transfer-title-font">送金金額</p>
                <p className="payment-info-text">{kingaku} 円</p>
            </div>
            <div className="transfer-title-position">
                <p className="transfer-title-font">メッセージ</p>
                <p className="payment-info-text">{message}</p>
            </div>
            <Button
                id="button"
                type="submit"
                color="error"
                variant="outlined"
                sx={{
                    bgcolor: "white",
                    color: "black",
                    boxShadow: 0,
                    borderColor: "black",
                    height: 50,
                    borderRadius: 3,
                    mt: 3,
                    mb: 2,
                    width: "79%",
                }}
                onClick={onPayment} // ボタンクリック時に onPayment を実行する
            >
                <p className="button-text">支払い</p>
            </Button>
        </div>
    );
};

export default Payment;