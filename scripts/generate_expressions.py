#!/usr/bin/env python3
"""Generate all character expression images using Gemini 3.1 Flash with normal as reference."""
import urllib.request
import json
import base64
import os
import time
import sys

BASE_DIR = os.path.join(os.path.dirname(__file__), '..', 'assets', 'images', 'characters')
ENV_PATH = os.path.join(os.path.dirname(__file__), '..', '.env')

def load_env():
    if not os.path.exists(ENV_PATH):
        return
    with open(ENV_PATH, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith('#') or '=' not in line:
                continue
            k, _, v = line.partition('=')
            os.environ.setdefault(k.strip(), v.strip())

load_env()
API_KEY = os.environ.get('GEMINI_API_KEY')
if not API_KEY:
    print('ERROR: GEMINI_API_KEY not set in .env')
    sys.exit(1)
URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image-preview:generateContent'

CHARACTERS = {
    'eunsu': {
        'ref': 'eunsu_normal.png',
        'base_desc': '긴 생머리 흑발, 따뜻한 갈색 눈, 아이보리 피부, 얇은 은테 안경, 크림색 블라우스에 네이비 가디건, 네이비 펜슬 스커트, 진주 귀걸이, 20대 중반 여교사',
        'expressions': {
            'eunsu_smile': '따뜻하고 포근한 모성적 미소, 입꼬리가 부드럽게 올라감, 눈이 초승달처럼 살짝 감김, 다정하고 안심시키는 표정, 양볼에 자연스러운 핑크빛 혈색.',
            'eunsu_gentle': '부드럽고 자상한 표정, 입술이 살짝 벌어진 채 미소, 촉촉한 윤기의 깊은 애정의 눈빛, 동공이 살짝 확대됨, 따뜻함과 애정이 가득.',
            'eunsu_shy': '시선이 오른쪽 아래를 향하며 회피, 양 볼과 귀 끝까지 퍼지는 진한 홍조, 입술을 살짝 깨물고 있는 모습, 당황하면서도 은근히 기뻐하는 복잡한 표정.',
            'eunsu_serious': '미소가 완전히 사라진 진지한 표정, 입술을 일자로 꽉 다문 모습, 눈이 날카롭게 변하고 눈꼬리가 미세하게 올라감, 전문적이고 권위있는 담임교사 분위기.',
            'eunsu_close': '극단적 클로즈업 구도 얼굴이 화면의 80% 차지, 의미심장한 미소 입꼬리 한쪽이 살짝 더 올라감, 금빛 하이라이트 동공이 크게 확대됨, 플레이어를 직접 바라보는 시선, 앞으로 살짝 몸을 기울인 자세.',
            'eunsu_angry': '깊이 찡그린 미간, 꽉 다문 입술 입꼬리가 아래로, 눈이 날카롭게 변하고 눈꼬리가 올라감, 강렬하게 정면을 쏘아보는 날카로운 눈빛, 흑발이 분노로 미세하게 흔들림.',
            'eunsu_cold': '일체의 미소 없는 무표정 일자로 다문 입술, 따뜻함이 사라진 어두운 갈색 눈 하이라이트가 작아지고 차가워짐, 피부가 평소보다 창백, 가늘게 뜬 계산적인 눈빛, 눈 밑에 미세한 다크서클 그림자.',
            'eunsu_obsessed': '비정상적으로 크게 뜬 눈에 바늘구멍처럼 수축된 극소 동공 눈동자에 붉은 빛 반사, 귀까지 찢어질 듯 넓은 미소 이빨이 전부 보임, 고개를 왼쪽으로 30도 부자연스럽게 기울임, 안경이 비뚤어지고 한쪽 렌즈에 금, 흐트러지고 엉킨 머리카락, 블라우스 칼라 흐트러지고 가디건이 벗겨짐, 얼굴에 땀방울.',
            'eunsu_dark': '긴 생머리가 얼굴 오른쪽을 커튼처럼 덮어 오른쪽 눈을 가림, 보이는 왼쪽 눈만 어둠 속에서 붉은빛으로 희미하게 빛남, 얼굴 오른쪽 절반이 깊은 그림자에 완전히 가려짐, 입꼬리가 부자연스럽게 살짝 올라간 음흉한 미소, 가디건 어깨가 한쪽으로 흘러내림.',
            'eunsu_warm': '부드럽고 자상한 표정, 입술이 살짝 벌어진 채 미소, 촉촉한 윤기의 깊은 애정의 눈빛, 따뜻함과 애정이 가득한 눈빛, 동공이 살짝 확대됨.',
        }
    },
    'sea': {
        'ref': 'sea_normal.png',
        'base_desc': '밤색 트윈테일에 분홍 리본, 헤이즐-그린 눈, 복숭아빛 피부, 코 위 주근깨, 분홍 별 헤어핀, 네이비 블레이저 교복 스타일 사복, 빨간 리본 타이, 타탄체크 스커트, 여성 학생 20세 이상',
        'expressions': {
            'sea_smile': '환하게 빛나는 활짝 핀 미소 치아가 보임, 눈이 초승달처럼 감기며 별 하이라이트가 더 밝아짐, 밝고 활기찬 분위기.',
            'sea_shy': '눈이 왼쪽 아래를 향하며 시선 회피 속눈썹 사이로 슬쩍 올려봄, 입술을 살짝 오므린 부끄러운 표정 (홍조 추가 금지, 피부색은 레퍼런스 그대로).',
            'sea_serious': '미소가 완전히 사라진 진지한 표정, 미간을 살짝 찡그리며 의심스럽게 캐묻는 눈빛, 눈이 날카롭게 변하고 눈꼬리가 살짝 올라감, 입술을 일자로 굳게 다문 모습.',
            'sea_sad': '미소가 사라지고 입꼬리가 자연스럽게 내려간 우울한 표정, 눈썹이 슬프게 중앙으로 모이며 올라감, 눈이 아래를 향하며 별 하이라이트가 흐릿하게 줄어듦.',
            'sea_cry': '눈가에 큰 눈물 한 방울이 맺혀 볼을 타고 흘러내리는 모습, 눈썹이 슬프게 중앙으로 모임, 입꼬리가 살짝 내려가 슬픈 표정, 시선은 정면 (피부색·조명·배경은 레퍼런스와 완전 동일).',
            'sea_hurt': '눈에 눈물이 고여 수면 위 빛처럼 흔들림, 아랫입술을 세게 깨물며 울음을 참는 모습, 배신당한 듯 상처받은 눈빛.',
            'sea_angry': '양볼을 부풀린 복어 같은 화난 표정, 깊이 찡그린 미간, 눈이 부릅뜨며 눈꼬리가 올라감, 코믹하지만 진심으로 속상한 느낌.',
            'sea_yandere': '양쪽 리본이 모두 풀려 한쪽은 어깨까지 흘러내리고 다른 쪽은 머리에 간신히 매달림, 별 헤어핀이 비스듬히 기울어짐, 트윈테일 머리카락이 사방으로 헝클어지고 잔머리가 얼굴 위로 흘러내림, 양쪽 눈동자 크기가 극단적으로 비대칭 한쪽은 바늘구멍처럼 매우 작게 한쪽은 홍채를 가득 채울 만큼 크게 확대, 흰자가 평소보다 더 많이 보이도록 눈을 부릅뜸, 입이 귀까지 닿을 듯 양 끝이 부자연스럽게 위로 끌어당겨진 매우 넓은 미소, 입꼬리가 평소 위치보다 두 배 이상 위로 올라감, 고개를 왼쪽으로 약 40도 부자연스럽게 기울임 목 근육이 미세하게 보일 정도, 양손을 모두 정면으로 내밀어 손가락을 갈고리처럼 살짝 구부린 자세, 블레이저 칼라가 한쪽으로 비뚤어지고 빨간 리본 타이가 풀려 비대칭으로 흘러내림, 셔츠 단추 하나가 풀린 듯 옷매무새가 흐트러짐 (단, 피부색·조명·배경·카메라 각도는 레퍼런스와 완전 동일).',
            'sea_dark': '양쪽 트윈테일 리본이 풀어져 늘어지고 트윈테일 자체가 헝클어져 잔머리가 얼굴 양옆을 커튼처럼 덮음 앞머리가 길게 내려와 눈썹을 가림, 별 헤어핀이 비뚤어짐, 양쪽 눈을 반쯤 감은 듯 게슴츠레하게 뜸 눈꺼풀이 무겁게 처짐, 양쪽 눈동자에서 하이라이트와 별 반사가 완전히 사라져 단색의 평평한 헤이즐-그린 색만 남은 유리구슬 같은 죽은 눈, 동공이 평소보다 작게 수축되어 흰자가 더 보임, 시선의 초점이 카메라를 통과해 먼 곳을 바라보는 듯한 텅 빈 눈빛, 눈썹이 무관심하게 평평함, 입을 완전히 닫은 일자 입술 입꼬리가 미세하게 아래로 처짐 표정이 사라진 굳은 무표정, 고개가 살짝 앞으로 숙여지고 한쪽으로 기울어짐, 양어깨가 비대칭으로 한쪽이 눈에 띄게 더 처짐, 양팔이 힘없이 옆으로 늘어진 자세 손가락이 부자연스럽게 살짝 구부러짐, 빨간 리본 타이가 비뚤어지고 블레이저 단추 하나가 풀어진 흐트러진 옷매무새 (단, 피부색·조명·배경·카메라 각도는 레퍼런스와 완전 동일, 입을 벌리지 말 것, 놀란 표정 절대 금지, 죽은 듯한 무표정만).',
            'sea_vulnerable': '밤색 분홍 리본 트윈테일이 축 처짐, 헤이즐-그린 눈이 크게 떠져 동공이 떨리듯 흔들림 눈가에 눈물이 고여 반사됨, 양팔로 자기 몸을 감싸 안듯 교차한 방어적 자세, 입술이 미세하게 떨리는 모습 울음을 꾹 참고 있지만 무너지기 직전, 평소의 당당함이 사라진 연약하고 작아진 느낌.',
            'sea_broken_smile': '헤이즐-그린 눈에 눈물이 가득 고여 있지만 흘리지 않음 별 하이라이트가 눈물에 일그러짐, 입꼬리를 억지로 위로 끌어올린 무너진 미소 웃고 있지만 눈은 울고 있음, 눈과 입의 감정이 정반대인 비극적 표정.',
        }
    },
    'riin': {
        'ref': 'riin_normal.png',
        'base_desc': '짧은 다크 퍼플 단발, 앰버 눈, 하프림 안경, 왼쪽 눈 아래 점, 검은 터틀넥 위에 흰 가운, 검은 슬랙스, 은색 목걸이, 클립보드, 20대 후반 보건교사',
        'expressions': {
            'riin_smile': '친절하고 안심시키는 미소, 입꼬리가 양쪽으로 고르게 올라감 치아가 살짝 보임, 앰버 눈이 부드럽게 휘며 눈꼬리가 내려감, 피부에 자연스러운 혈색, 다가가기 쉬운 따뜻한 표정이지만 눈 속에 미세한 관찰의 시선.',
            'riin_gentle': '만족스럽고 우아한 미소, 고개를 살짝 옆으로 기울이며 눈을 반쯤 감은 고양이 같은 만족감, 비밀을 알고 있는 듯한 여유로운 표정.',
            'riin_seductive': '반쯤 감은 앰버 눈 속눈썹이 그림자를 드리움 유혹적인 눈빛, 앞머리가 한쪽 눈을 살짝 가림, 입술에 미세한 광택, 오른손 검지를 입술에 살짝 대고 있는 쉿 제스처, 의미심장한 비대칭 미소, 가운이 한쪽 어깨에서 살짝 벗겨짐.',
            'riin_close': '극단적 클로즈업 구도 얼굴이 화면의 80% 차지, 앰버 눈이 크게 보이는 클로즈업, 피부 결이 보일 듯한 가까운 거리, 한쪽 눈썹을 미세하게 올린 관찰하고 분석하는 표정, 위에서 내려다보는 듯한 앵글.',
            'riin_pleased': '흡족하고 우아한 미소, 앰버 눈이 반달 모양으로 부드럽게 휘며 만족한 고양이의 눈, 양볼에 자연스러운 혈색, 눈을 반쯤 감은 채 고개를 살짝 기울이며 만족하는 표정, 오른손은 턱 아래에 살짝 갖다 댐.',
            'riin_cold': '완전히 무감정한 임상적 시선 실험 대상을 관찰하는 과학자의 눈, 앰버 눈에서 온기가 완전히 사라지고 유리 같은 무기질적 광택만 남음, 피부톤이 창백하고 차가움, 가운 단추가 끝까지 잠기고 자세가 경직됨, 일체의 감정이 지워진 냉담한 표정.',
            'riin_dark': '짧은 다크 퍼플 단발이 그림자에 거의 검게 보임, 앰버 눈이 어둠 속에서 노란 빛으로 형광처럼 빛남 동공이 세로로 좁아진 느낌, 창백한 피부에 눈 아래 깊은 그림자, 오른손에 의료용 주사기 들고 있음 보라색 액체, 얼굴 윗부분이 깊은 그림자에 덮임, 음흉하고 위협적인 미소 치아가 드러남.',
            'riin_neutral': '중립적이고 무표정에 가까운 담담한 얼굴, 차분하고 분석적인 눈빛 약간 눈을 가늘게 뜸, 담담하고 침착한 표정 입술은 자연스러운 닫힘.',
        }
    },
    'yuna': {
        'ref': 'yuna_normal.png',
        'base_desc': '어깨 길이 웨이브 갈색 머리 오른쪽 땋은머리, 다크 브라운 눈, 창백한 피부, 크림색 오버사이즈 가디건, 교복 스타일 사복, 빈티지 필름 카메라, 내성적인 여성 학생 20세 이상',
        'expressions': {
            # yuna_smile already exists - skip
            'yuna_shy': '눈이 아래를 향해 시선 회피 속눈썹이 길게 내려뜨려짐, 양 볼과 귀끝까지 빨갛게 물든 뚜렷한 홍조, 창백한 피부에 대비되는 선명한 붉은 볼, 부끄러워서 눈을 못 마주치는 표정 입술은 소매 뒤에 숨겨진 채 살짝 벌어짐.',
            'yuna_scared': '눈이 비정상적으로 크게 뜨임 동공이 수축되고 흰자가 많이 보임, 눈 아래에 공포의 그림자, 피부가 훨씬 더 창백해짐 입술에 혈색이 사라짐, 머리카락이 공포로 미세하게 곤두섬 땋은머리가 풀려감, 눈에 띄게 떨리는 어깨.',
            'yuna_determined': '눈에 이전에 없던 강한 빛 하이라이트가 크고 선명, 피부톤에 혈색이 돌아옴, 자세가 곧게 펴짐, 머리카락이 바람에 살짝 날림, 굳게 다문 입술 턱에 힘이 들어감, 두려움을 이겨낸 단단하고 맹렬한 결의의 눈빛.',
            'yuna_desperate': '눈에 눈물이 맺혀 반짝이며 간절함이 가득, 창백한 피부에 눈가와 코끝이 울음으로 빨개짐, 머리카락이 흐트러져 얼굴에 걸림, 앞으로 뻗은 양손 가디건 소매에서 손가락이 간신히 나온 모습, 입을 벌려 뭔가를 애원하듯 외치는 표정, 눈썹이 중앙으로 몰린 절박한 눈빛.',
            'yuna_cry': '눈에서 소리 없이 흘러내리는 큰 눈물방울 속눈썹이 젖어 뭉침, 피부에 눈가 코 볼이 얼룩덜룩 빨개짐, 머리카락이 얼굴 앞으로 떨어짐, 고개를 숙이고 소리 없이 흐느끼는 모습, 가디건 소매로 눈물을 닦으려는 듯 오른손을 얼굴 가까이 가져간 자세.',
            'yuna_weak': '극도로 마르고 가냘픈 체형 쇄골이 도드라짐, 머리카락이 기름지고 엉키고 흐트러짐 땋은머리 장식 풀림, 눈 초점이 안 맞고 풀려서 반쯤 감긴 상태 눈 아래 진한 다크서클, 병적으로 창백한 피부 입술이 갈라지고 건조함, 찢어지고 더러워진 블레이저 교복 스타일 사복 가디건 없음, 오른팔 안쪽에 반창고와 주사 바늘 자국, 힘없이 한쪽으로 기울어져 축 처진 자세.',
        }
    },
    'seolhwa': {
        'ref': 'seolhwa_normal.png',
        'base_desc': '극도로 긴 은백색 생머리, 창백한 아이스 블루 눈, 도자기 같은 피부, 바랜 구식 네이비 세일러복, 롱 플리츠 스커트, 신비로운 분위기의 여성 20세 이상',
        'expressions': {
            'seolhwa_smile': '작고 온화하고 평온한 안도의 미소 입꼬리가 아주 살짝만 올라감, 아이스 블루 눈에 처음으로 작은 따뜻한 하이라이트가 생김, 양볼에 매우 옅은 핑크빛, 깊은 감사와 해방이 담긴 눈빛 눈가에 미세한 눈물 한 방울, 은백색 머리카락이 은은하게 빛남.',
            'seolhwa_sad': '깊은 우수와 슬픔이 가득한 표정 수백 년의 고독을 담은 눈, 은백색 머리카락이 얼굴 오른쪽을 커튼처럼 덮어 오른쪽 눈을 가림, 보이는 왼쪽 눈에 투명한 눈물이 고여 렌즈 같은 효과, 피부가 더욱 창백해지고 입술에 색이 없음, 몸 윤곽이 평소보다 더 흐릿하게 번짐.',
            'seolhwa_fade': '은백색 머리카락이 빛나는 입자로 분해되어 흩어짐 끝부터 사라져감, 아이스 블루 눈이 빛을 잃어가며 투명해짐, 피부가 반투명하게 변하며 뒤가 비침, 옷의 윤곽선이 흐릿해지고 색이 빠짐, 몸 전체가 반투명 유령 같은 상태 팔다리 끝부터 빛나는 입자로 녹아 흩어짐, 오른손을 앞으로 뻗으며 무언가를 잡으려는 자세.',
            'seolhwa_ghost': '은백색 머리카락이 중력을 거스르듯 위와 옆으로 떠오름 물속에 있는 것처럼, 아이스 블루 눈이 형광처럼 밝게 빛나며 동공이 사라짐, 피부가 완전히 투명해져 뒤가 비침, 옷이 유령처럼 펄럭임, 몸 주위의 빛나는 청백색 윤곽선 네온 같은 빛 라인, 바닥에서 10cm 떠 있는 자세, 완전한 유령의 초자연적 모습.',
        }
    },
}

def generate_expression(char_name, ref_path, base_desc, expr_name, expr_desc):
    """Generate one expression image using Gemini 3.1 Flash with reference."""
    out_path = os.path.join(BASE_DIR, f'{expr_name}.png')
    if os.path.exists(out_path):
        print(f'  SKIP (exists): {expr_name}.png')
        return True

    with open(ref_path, 'rb') as f:
        ref_img = base64.b64encode(f.read()).decode()

    prompt = f"""이 레퍼런스 이미지의 캐릭터를 그대로 사용하되, 얼굴 표정과 자세만 변경해줘.

[픽셀 단위로 동일하게 유지]
- 캐릭터 외형: {base_desc}
- 피부색·피부톤: 레퍼런스와 정확히 동일
- 조명·라이팅: 레퍼런스와 정확히 동일한 톤·명암·채도·색온도
- 배경: 단색 순수 마젠타 #FF00FF 평탄한 배경
- 카메라 각도, 구도, 거리, 캐릭터 크기, 화면 내 위치
- 의상, 헤어, 액세서리 색상과 디테일

[변경 — 표정(눈/입/눈썹)과 자세만]
{expr_desc}

스타일: 비주얼 노벨 캐릭터 스프라이트, DDLC 스타일, 깔끔한 선화, 선명한 디지털 셀 채색."""

    payload = json.dumps({
        'contents': [{'parts': [
            {'inlineData': {'mimeType': 'image/png', 'data': ref_img}},
            {'text': prompt}
        ]}],
        'generationConfig': {'responseModalities': ['IMAGE', 'TEXT']}
    }).encode()

    req = urllib.request.Request(URL, data=payload, headers={'Content-Type': 'application/json', 'x-goog-api-key': API_KEY}, method='POST')

    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=180) as resp:
                result = json.load(resp)
            for candidate in result.get('candidates', []):
                for part in candidate.get('content', {}).get('parts', []):
                    if 'inlineData' in part:
                        img_data = base64.b64decode(part['inlineData']['data'])
                        with open(out_path, 'wb') as f:
                            f.write(img_data)
                        print(f'  OK: {expr_name}.png ({len(img_data)} bytes)')
                        return True
            print(f'  WARN: No image in response for {expr_name}')
            return False
        except Exception as e:
            print(f'  RETRY {attempt+1}/3: {expr_name} - {e}')
            time.sleep(5)

    print(f'  FAIL: {expr_name}')
    return False

def main():
    only = None
    for i, arg in enumerate(sys.argv[1:]):
        if arg == '--only' and i + 1 < len(sys.argv) - 1:
            only = sys.argv[i + 2]

    chars = {k: v for k, v in CHARACTERS.items() if not only or k == only}
    if only and not chars:
        print(f'ERROR: character "{only}" not found. Available: {", ".join(CHARACTERS.keys())}')
        sys.exit(1)

    total = sum(len(c['expressions']) for c in chars.values())
    done = 0
    failed = []

    for char_name, char_data in chars.items():
        ref_path = os.path.join(BASE_DIR, char_data['ref'])
        if not os.path.exists(ref_path):
            print(f'ERROR: Reference not found: {ref_path}')
            continue

        print(f'\n=== {char_name} ({len(char_data["expressions"])} expressions) ===')
        for expr_name, expr_desc in char_data['expressions'].items():
            done += 1
            print(f'[{done}/{total}] {expr_name}...')
            if not generate_expression(char_name, ref_path, char_data['base_desc'], expr_name, expr_desc):
                failed.append(expr_name)
            time.sleep(2)  # rate limit buffer

    print(f'\n=== DONE: {done - len(failed)}/{total} success, {len(failed)} failed ===')
    if failed:
        print(f'Failed: {", ".join(failed)}')

if __name__ == '__main__':
    main()
