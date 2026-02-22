using System.Text.RegularExpressions;

namespace CRM.Api.Helpers
{
    public static class StringHelpers
    {
        public static string StripHtml(string input)
        {
            if (string.IsNullOrEmpty(input)) return string.Empty;
            return Regex.Replace(input, "<.*?>", string.Empty);
        }
    }
}
