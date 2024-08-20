export interface IEmotion {
	emoTextList: string[]
	transform: (content: string) => string
	textToImg: (content: string) => string
	textToPath: (content: string) => string
}

const emoTextList = ['憨笑', '媚眼', '开心', '坏笑', '可怜', '爱心', '笑哭', '拍手', '惊喜', '打气',
	'大哭', '流泪', '饥饿', '难受', '健身', '示爱', '色色', '眨眼', '暴怒', '惊恐',
	'思考', '头晕', '大吐', '酷笑', '翻滚', '享受', '鼻涕', '快乐', '雀跃', '微笑',
	'贪婪', '红心', '粉心', '星星', '大火', '眼睛', '音符', "叹号", "问号", "绿叶",
	"燃烧", "喇叭", "警告", "信封", "房子", "礼物", "点赞", "举手", "拍手", "点头",
	"摇头", "偷瞄", "庆祝", "疾跑", "打滚", "惊吓", "起跳"
]

const transform = (content) => content.replace(/\#[\u4E00-\u9FA5]{1,3}\;/gi, textToImg)

const textToImg = (emoText) => {
	let word = emoText.replace(/\#|\;/gi, '');
	let idx = emoTextList.indexOf(word);
	if (idx == -1) {
		return emoText;
	}
	let path = textToPath(emoText);
	// #ifdef MP
	// 微信小程序不能有前面的'/'
	path = path.slice(1);
	// #endif
	return `<img src="${path}" style="with:35px;height:35px;
		margin: 0 -2px;vertical-align:bottom;"/>`
}

const textToPath = (emoText) => {
	let word = emoText.replace(/\#|\;/gi, '');
	let idx = emoTextList.indexOf(word);
	return `/static/emoji/${idx}.gif`;
}

const emotion: IEmotion = {
	emoTextList,
	transform,
	textToImg,
	textToPath
}

export default emotion