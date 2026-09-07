namespace EuP.Domain.Enums
{
    public enum LessonContentType
    {
        Video = 1,
        Text = 2,
        File = 3,
        Link = 4,

        // EN: Interactive HTML simulator saved as raw HTML/JS and rendered to students in a sandboxed iframe
        // AR: محاكي تفاعلي بصيغة HTML يُحفظ كنص ويُعرض للطلاب داخل إطار معزول
        Simulation = 5
    }


}
