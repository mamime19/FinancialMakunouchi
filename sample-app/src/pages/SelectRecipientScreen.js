import React, { useState, useEffect } from 'react';
import SelectRecipient from '../templates/SelectRecipient';
import db from '../db.json';
import { initialUserNumber } from '../constants';

const SelectRecipientScreen = () => {
    const [data, setData] = useState([]);

     useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        // 自身のユーザ情報は表示しないようにフィルタリング
        setData(db.userTable.filter(user => user.kozaBango !== db.userTable[initialUserNumber].kozaBango));
    } 

    return (
        <div>
            <SelectRecipient
                users={data}
            />
        </div>
    );
};

export default SelectRecipientScreen;

