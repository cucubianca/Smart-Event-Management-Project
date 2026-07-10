public class SentimentAnalyzer
{
private static readonly HashSet<string> Positive = new(StringComparer.OrdinalIgnoreCase)
{
    "amazing","enjoy","great","excellent","fantastic","wonderful","perfect","nice","good","lovely",
    "awesome","superb","brilliant","positive","happy","joyful","uplifting","delightful",
    "enjoyable","fun","smooth","easy","pleasant","comfortable","relaxing","refreshing",
    "satisfying","rewarding","seamless","efficient","organized","clean","clear",
    "friendly","helpful","kind","polite","supportive","attentive","professional",
    "welcoming","respectful","patient","cheerful","courteous",
    "strong","valuable","incredible","impressive","effective","productive","reliable",
    "fast","quick","responsive","engaging","informative","useful","beneficial",
    "beautiful","nice","pretty","vibrant","cozy","bright","calm","peaceful",
    "stylish","appealing","inviting","warm",
    "fantabulous","phenomenal","outstanding","top","excellent","super","marvelous",
    "terrific","splendid","glorious",
    "enjoyed","enjoying","enjoys",
    "loved","loving","love","loves",
    "liked","liking","like","likes",
    "impressed","impresses",
    "satisfied","satisfies",
    "recommend","recommended","recommends",
    "worked","works","working",
    "helped","helps","helping",
    "thrilled","excited","exceptional","exceeded","flawless","stellar","superior",
    "gorgeous","charming","graceful","elegant","polished","tidy","spotless",
    "generous","thoughtful","considerate","genuine","trustworthy","dependable",
    "knowledgeable","skilled","talented","competent","capable",
    "convenient","affordable","worthwhile","memorable","enjoyment",
    "grateful","thankful","appreciated","appreciate","glad","pleased","content",
    "hilarious","funny","witty","charismatic","charming",
    "solid","sturdy","durable","robust","intuitive","user-friendly",
    "prompt","punctual","timely","accommodating","flexible",
    "delicious","tasty","flavorful","fresh","crisp","juicy",
    "spacious","roomy","comfy","cushy",
    "recommend","five-star","top-notch","first-class","world-class",
    "win","won","winning","success","successful","thrive","thriving"
};

private static readonly HashSet<string> Negative = new(StringComparer.OrdinalIgnoreCase)
{
    "bad","terrible","awful","poor","boring","messy","chaotic","disappointing","weak",
    "unpleasant","negative","sad","horrible","confusing","slow","rude","unhelpful",
    "difficult","annoying","ugly","stressful","noisy","crowded","uncomfortable",
    "frustrating","complicated","tedious","exhausting","painful","clunky","laggy",
    "buggy","broken","inconsistent","unreliable","disorganized",
    "impolite","unfriendly","hostile","dismissive","careless","unprofessional",
    "ignorant","arrogant","lazy","inattentive","unresponsive",
    "slow","inefficient","wasteful","useless","pointless","weak","poor","low",
    "faulty","defective","inadequate","insufficient","subpar","mediocre",
    "dirty","dark","cold","uninviting","dull","gloomy","unappealing","harsh",
    "horrendous","atrocious","abysmal","disastrous","pathetic","lousy","crappy",
    "disappointed","disappoints","disappointment",
    "frustrated","frustrates",
    "annoyed","annoys",
    "confused","confuses",
    "failed","fails","failing","failure",
    "broke","breaking","breaks",
    "hated","hating","hate","hates",
    "disliked","disliking","dislike","dislikes",
    "regret","regretted","regrets","regrettable",
    "disgusting","repulsive","revolting","nauseating",
    "cheap","flimsy","shoddy","shabby","cramped",
    "rip-off","overpriced","scam","fraud","fraudulent",
    "incompetent","clueless","dishonest","untrustworthy","deceptive",
    "condescending","patronizing","insulting","offensive","humiliating",
    "neglected","neglectful","overlooked","ignored",
    "delayed","late","overdue","stuck","glitchy","crash","crashed","crashing",
    "miserable","unhappy","upset","angry","furious","irritated","irritating",
    "worthless","dreadful","appalling","unacceptable","intolerable",
    "outdated","obsolete","stale","spoiled","rotten",
    "loud","chaotic","cluttered","cramped","claustrophobic",
    "unsafe","dangerous","risky","hazardous",
    "lose","lost","losing","loss","fail","worst",
    "avoid","regretful","waste","wasted"
};

    private static readonly HashSet<string> Negators = new(StringComparer.OrdinalIgnoreCase)
    {
        "not","no","never","n't","without","hardly","barely","isn't","wasn't","weren't",
        "don't","doesn't","didn't","can't","couldn't","won't","wouldn't","shouldn't","aren't"
    };
    private const int NegationWindow = 3;
    public SentimentOutput Analyze(string text)
    {
        var rawWords = text
            .ToLowerInvariant()
            .Split(new[] { ' ', '.', ',', '!', '?', ';', ':' }, StringSplitOptions.RemoveEmptyEntries);
        
        var words = rawWords.Select(w => w.Trim('\'', '"')).ToArray();

        double score = 0;

        for (int i = 0; i < words.Length; i++)
        {
            var word = words[i];
            bool isPositive = Positive.Contains(word);
            bool isNegative = Negative.Contains(word);

            if (!isPositive && !isNegative)
                continue;

            bool negated = IsNegatedAt(words, i);

            if (isPositive)
                score += negated ? -1 : 1;
            else if (isNegative)
                score += negated ? 1 : -1; 
        }

        bool result = score >= 0;
        double magnitude = Math.Abs(score);
        // 0.5–1.0 confidence range; more matched/flipped words = more confident
        double confidence = magnitude == 0 ? 0.5 : 0.5 + Math.Min(magnitude / 6.0, 0.5);

        return new SentimentOutput { IsPositive = result, Probability = (float)confidence };
    }

    private static bool IsNegatedAt(string[] words, int index)
    {
        int start = Math.Max(0, index - NegationWindow);
        for (int j = index - 1; j >= start; j--)
        {
            if (Negators.Contains(words[j]))
                return true;

            if (words[j] == "but" || words[j] == "however" || words[j] == "although")
                break;
        }
        return false;
    }
}