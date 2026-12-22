import React from 'react';
import human1 from './images/human1.png';

function Sent() {
	return(
		<div>
			<img src={human1} alt="text" width="100px" height="100px"></img>
			<h1>名前</h1>
			<h1>口座番号</h1>
			<h1>預金残高</h1>
			<h1>1000円</h1>
			<button type="button" className="bg-blue-600 text-white px-6 py-3 rounded-lg">送金する</button>
		</div>
	);
}
export default Sent;