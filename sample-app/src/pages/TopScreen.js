import React, { useState, useEffect } from 'react';
import Top from '../templates/Top';
import db from '../db.json';
import { initialUserNumber } from '../constants';

import reset from './../css/reset.css';
import base from './../css/base.css';
import module from './../css/module.css';

const TopScreen = () => {
    const [data, setData] = useState(null);

    useEffect(() => {
        // モックデータをセット
        setData(db);
    }, []); 
console.log(data)
    return (
        <div>
            {data ? (
                <div>
                    <Top
                        kozaBango={data.userTable[initialUserNumber].kozaBango}
                        name={data.userTable[initialUserNumber].name}
                        zandaka={data.userTable[initialUserNumber].zandaka}
                        destination1="/select-recipient"
                        button_title1="送金する"
                        destination2="/generate-link"
                        button_title2="請求する"
                        destination3="/history"
                        button_title3="請求履歴"
                    />
                </div>
            ) : (
                <p>Loading...</p>
            )}
        </div>
    );
};

export default TopScreen;







