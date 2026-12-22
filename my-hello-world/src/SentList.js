import React from 'react';
import human1 from './images/human1.png';
import human2 from './images/human2.png';
import human3 from './images/human3.png';
import human4 from './images/human4.png';
import human5 from './images/human5.png';
import human6 from './images/human6.png';
import db from './db.json';
import { useNavigate } from 'react-router-dom';
import './SentList.css';

function SentList() {
	const userId = "1";
	const users = db.userTable.filter(
		user => user.id !==userId
	);
	const humans = [human1, human2, human3, human4, human5, human6]
  const navigate = useNavigate();
	return(
		<div>
      <h1>ユーザー一覧</h1>

      {users.map((user) => (
        <div key={user.id}>

          <img
            src={humans[user.id - 1]}
            alt={user.name}
            width="50"
            height="50"
          />

          <p>{user.name}</p>
          <button onClick={() => navigate(`/sentinput/${user.id}`)} type="button" className="bg-blue-600 text-white px-6 py-3 rounded-lg">
            送金する
          </button>

        </div>
      ))}
    </div>
	);
}
export default SentList;