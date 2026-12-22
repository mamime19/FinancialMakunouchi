import React from 'react';
import db from './db.json';
import { useState } from "react"

function SentInput() {
	const [input, setInput] = useState("");

	return(
		<div>
			<p>hello</p>

			<input type="number"
					placeholder="金額を入力してください"
					min="0"
					value={input}
					onChange={(e) => setInput(e.target.value)}
			/>
			<button disabled={input.trim() === ""}>
				送信
			</button>

		</div>
	);
}
export default SentInput;