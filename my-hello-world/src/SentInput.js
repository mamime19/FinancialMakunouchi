import React from 'react';
import db from './db.json';
import { useState } from "react"
import { useNavigate } from "react-router-dom";


function SentInput() {
	const [input, setInput] = useState("");
	const navigate = useNavigate();

	return(
		<div>
			<p>送金金額</p>

			<input type="number"
					placeholder="金額を入力してください"
					min="0"
					value={input}
					onChange={(e) => setInput(e.target.value)}
			/>
			<span className="yen">円</span>
			
			<button
  					disabled={input.trim() === ""}
  					onClick={() => navigate("/SentComplete")}
  					type="button"
  					className="bg-blue-600 text-white px-6 py-3 rounded-lg"
			>
				送信
			</button>

		</div>
	);
}
export default SentInput;