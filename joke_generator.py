import requests
import json
from typing import Dict, Optional

class JokeGenerator:
    \"\"\"Generate random jokes from external APIs\"\"\"
    
    # Available joke APIs
    JOKE_APIS = {
        'official': 'https://official-joke-api.appspot.com/random_joke',
        'jokes': 'https://v2.jokeapi.dev/joke/Any',
        'dad': 'https://icanhazdadjoke.com/',
        'programming': 'https://v2.jokeapi.dev/joke/Programming',
    }
    
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
    
    @staticmethod
    def _validate_response(response) -> bool:
        \"\"\"Validate API response\"\"\"
        return response.status_code == 200
    
    def get_random_joke(self, api_type: str = 'official') -> Optional[Dict]:
        \"\"\"
        Get a random joke from specified API
        
        Args:
            api_type: Type of joke API ('official', 'jokes', 'dad', 'programming')
        
        Returns:
            Dictionary with joke data or None if failed
        \"\"\"
        if api_type not in self.JOKE_APIS:
            print(f"❌ API نوع غير صحيح. الخيارات: {list(self.JOKE_APIS.keys())}")
            return None
        
        try:
            url = self.JOKE_APIS[api_type]
            response = self.session.get(url, timeout=10)
            
            if not self._validate_response(response):
                print(f"❌ خطأ: كود الحالة {response.status_code}")
                return None
            
            data = response.json()
            
            # Parse different API formats
            if api_type == 'official':
                return self._parse_official(data)
            elif api_type == 'jokes':
                return self._parse_jokeapi(data)
            elif api_type == 'dad':
                return self._parse_dad_joke(data)
            elif api_type == 'programming':
                return self._parse_jokeapi(data)
                
        except requests.Timeout:
            print("❌ خطأ: انتهت مهلة الاتصال")
        except requests.RequestException as e:
            print(f"❌ خطأ في الاتصال: {str(e)}")
        except json.JSONDecodeError:
            print("❌ خطأ: لم يتمكن من قراءة الرد")
        
        return None
    
    @staticmethod
    def _parse_official(data: Dict) -> Dict:
        \"\"\"Parse Official Joke API response\"\"\"
        return {
            'type': 'تحضير',
            'joke': data.get('setup', ''),
            'punchline': data.get('punchline', ''),
            'id': data.get('id'),
            'api': 'Official Joke API'
        }
    
    @staticmethod
    def _parse_jokeapi(data: Dict) -> Dict:
        \"\"\"Parse JokeAPI response\"\"\"
        if data.get('type') == 'single':
            return {
                'type': 'واحد',
                'joke': data.get('joke', ''),
                'punchline': '',
                'id': data.get('id'),
                'category': data.get('category', 'عام'),
                'api': 'JokeAPI'
            }
        else:
            return {
                'type': 'تحضير',
                'joke': data.get('setup', ''),
                'punchline': data.get('delivery', ''),
                'id': data.get('id'),
                'category': data.get('category', 'عام'),
                'api': 'JokeAPI'
            }
    
    @staticmethod
    def _parse_dad_joke(data: Dict) -> Dict:
        \"\"\"Parse Dad Jokes API response\"\"\"
        return {
            'type': 'والد',
            'joke': data.get('joke', ''),
            'punchline': '',
            'id': data.get('id', ''),
            'api': 'icanhazdadjoke.com'
        }
    
    def format_joke(self, joke_data: Optional[Dict]) -> str:
        \"\"\"Format joke for display\"\"\"
        if not joke_data:
            return "❌ لم يتمكن من الحصول على نكتة"
        
        formatted = f"\n📝 **نكتة عشوائية** 🎭\n"
        formatted += f"━━━━━━━━━━━━━━━━━━━━━\n"
        formatted += f"📌 {joke_data['joke']}\n"
        
        if joke_data.get('punchline'):
            formatted += f"\n😂 **الخاتمة:**\n{joke_data['punchline']}\n"
        
        if joke_data.get('category'):
            formatted += f"\n🏷️ **الفئة:** {joke_data['category']}\n"
        
        formatted += f"\n🔗 **المصدر:** {joke_data['api']}\n"
        formatted += f"━━━━━━━━━━━━━━━━━━━━━"
        
        return formatted
    
    def get_multiple_jokes(self, count: int = 3, api_type: str = 'official') -> list:
        \"\"\"Get multiple jokes at once\"\"\"
        jokes = []
        for _ in range(count):
            joke = self.get_random_joke(api_type)
            if joke:
                jokes.append(joke)
        return jokes


# Example usage
if __name__ == "__main__":
    generator = JokeGenerator()
    
    print("\\n🎯 اختبار منصات النكت المختلفة:\\n")
    
    # Test each API
    apis = ['official', 'jokes', 'dad', 'programming']
    
    for api in apis:
        print(f"\\n{'='*50}")
        print(f"🔄 جاري الاتصال ب: {api}")
        print(f"{'='*50}")
        
        joke = generator.get_random_joke(api)
        if joke:
            print(generator.format_joke(joke))
        else:
            print("❌ فشل الاتصال")
    
    print(f"\\n\\n{'='*50}")
    print("📊 اختبار الحصول على عدة نكت")
    print(f"{'='*50}\\n")
    
    jokes = generator.get_multiple_jokes(count=2, api_type='jokes')
    for i, joke in enumerate(jokes, 1):
        print(f"\\n🎭 النكتة #{i}:")
        print(generator.format_joke(joke))
