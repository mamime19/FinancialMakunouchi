

            <p>口座番号：{recipient.kozaBango}</p>
            </div>
            <div className="sent-form">
            <p>
                送金可能上限金額：
                {maxAmount.toLocaleString()}円
            </p>

			<h4>送金金額入力</h4>
				<input
					type="text"
					inputMode="numeric"
					placeholder="金額を入力してください"
					value={amount}
					onChange={(e) => {
						const value = e.target.value.replace(/[^0-9]/g, "");
						setAmount(value);
					}}
				/>
			<h4>メッセージ</h4>
			<div className="amount-input">
				<input
					type="text"
					placeholder="メッセージを入力してください"
					value={input}
					onChange={(e) => setInput(e.target.value)}
				/>
			</div>

			<button
  					disabled={!isValidAmount || isSending}
  					onClick={handleTransfer}
  					type="button"
  					className="sent-button"
			>
				{isSending ? "送金中..." : "送金する"}
			</button>

            {isOverBalance && (
                <p style={{ color: "red" }}>
                    送金可能な上限金額を超えています
                </p>
            )}

           <button onClick={() => navigate("/")} type="button" className="home-button">
            ホーム画面に戻る
            </button>

            </div>
        </div>
    );
}

export default SentList;