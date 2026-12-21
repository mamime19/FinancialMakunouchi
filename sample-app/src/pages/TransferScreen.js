import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button, TextField, Typography, InputAdornment } from '@mui/material';
import Stack from '@mui/joy/Stack';
import human2 from './../images/human2.png';
import human3 from './../images/human3.png';
import human4 from './../images/human4.png';
import human5 from './../images/human5.png';
import human6 from './../images/human6.png';
import reset from './../css/reset.css';
import base from './../css/base.css';
import module from './../css/module.css';
import db from '../db.json'; 
import { initialUserNumber } from '../constants';

const TransferScreen = () => {
    const navigate = useNavigate();
    const { state } = useLocation();
    const { name, destinationKozaBango, index, zandaka, id } = state || {};

    const [num, setNum] = useState('');
    const [isDisabled, setIsDisabled] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');
    const [userData, setUserData] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        // モックデータの中から送金元のユーザ情報を取得
        const filteredData = db.userTable.filter(user => user.kozaBango ===  db.userTable[initialUserNumber].kozaBango);
        setUserData(filteredData[initialUserNumber]); 
    }

    const handleChange = (e) => {
        const inputValue = e.target.value;
        const regex = /^[0-9\b]+$/;

        if (inputValue === '' || regex.test(inputValue)) {
            setNum(inputValue);
        }

        if (inputValue === '' || Number(inputValue) > userData.zandaka) {
            setErrorMessage(inputValue === '' ? '' : '送金上限額を超えています');
            setIsDisabled(true);
        } else {
            setErrorMessage('');
            setIsDisabled(false);
        }
    };

    const transaction = (kingaku) => {
        // 自分の口座から減算
        fetch(`http://localhost:3011/userTable/${userData.id}?kozaBango=${db.userTable[initialUserNumber].kozaBango}&kingaku=-${kingaku}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                zandaka: userData.zandaka - kingaku,
            }),
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(data => {
                console.log('成功した場合のデータ:', data);
            })
            .catch(error => {
                console.error('エラーが発生しました:', error);
            });

        // 相手の口座に加算する
        fetch(`http://localhost:3011/userTable/${id}?kozaBango=${destinationKozaBango}&kingaku=${kingaku}&name=${name}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                zandaka: zandaka + kingaku,
            }),
        });

        // 画面遷移
        navigate('/success');
    };

    const imageArray = [human2, human3, human4, human5, human6];

    return (
        <div className="full-page">
            <div className="address-title-position">
                <div className="transfer-title-position">
                    <p className="transfer-title-font">送金先</p>
                </div>
            </div>

            <div className="transfer-title-position">
                <Stack direction="row">
                    <img className="image" src={imageArray[index]} alt="user" />
                    <p className="icon-username-text">{name}</p>
                </Stack>
            </div>

            <div className="transfer-title-position">
                <p className="transfer-title-font">送金上限額</p>
            </div>
            <p className="transfer-zandaka-text">{userData && `${userData.zandaka}円`}</p>

            <div className="transfer-kingaku-title-position">
                <div className="transfer-title-position">
                    <p className="transfer-title-font">送金金額</p>
                </div>
            </div>

            <div>
                <TextField
                    type="number"
                    placeholder="金額"
                    variant="outlined"
                    value={num}
                    onChange={handleChange}
                    sx={{
                        bgcolor: 'white',
                        color: 'black',
                        boxShadow: 0,
                        borderColor: 'black',
                        height: '8vh',
                        borderRadius: 3,
                        mt: 3,
                        mb: 2,
                        width: '79%',
                        fontSize: '3rem',
                    }}
                    InputProps={{
                        style: {
                            borderRadius: '10px',
                            height: '100%',
                        },
                        inputProps: {
                            style: { textAlign: 'center', fontSize: '3.5rem', padding: 10 },
                        },
                        endAdornment: (
                            <InputAdornment position="end">
                                <Typography variant="h6" style={{ fontSize: '3.5rem' }}>
                                    円
                                </Typography>
                            </InputAdornment>
                        ),
                    }}
                />
                {errorMessage !== '' && (
                    <div className="error-message">
                        <p>{errorMessage}</p>
                    </div>
                )}
            </div>

            <div className="transfer-title-position">
                <p className="transfer-title-font">メッセージ（任意）</p>
            </div>
            <TextField
                name="message"
                placeholder="メッセージ"
                sx={{
                    bgcolor: 'white',
                    color: 'black',
                    boxShadow: 0,
                    borderColor: 'black',
                    height: '8vh',
                    borderRadius: 3,
                    mt: 3,
                    mb: 2,
                    width: '79%',
                    fontSize: '1rem',
                }}
                margin="normal"
                InputProps={{
                    style: {
                        borderRadius: '10px',
                        height: '100%',
                    },
                    inputProps: {
                        style: { textAlign: 'center', fontSize: '3.5rem', padding: 10 },
                    },
                }}
            />

            <Button
                id="button"
                disabled={isDisabled}
                type="submit"
                color="error"
                variant="contained"
                sx={{
                    bgcolor: 'red',
                    color: 'black',
                    boxShadow: 0,
                    borderColor: 'black',
                    height: '8vh',
                    borderRadius: 3,
                    mt: 3,
                    mb: 2,
                    width: '79%',
                    fontSize: '1rem',
                }}
                onClick={() => transaction(Number(num))}
            >
                <p className="transfer-kingaku-font">送金</p>
            </Button>
        </div>
    );
};

export default TransferScreen;
