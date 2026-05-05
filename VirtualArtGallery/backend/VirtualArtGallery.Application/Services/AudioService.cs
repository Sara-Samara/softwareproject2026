// backend/VirtualArtGallery.Application/Services/AudioService.cs
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Logging;
using VirtualArtGallery.Application.Common;
using VirtualArtGallery.Infrastructure.Configurations;

namespace VirtualArtGallery.Application.Services;

public class AudioService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ILogger<AudioService> _logger;
    private readonly OpenAISettings _settings;

    public AudioService(
        IHttpClientFactory httpClientFactory,
        ILogger<AudioService> logger,
        IOptions<OpenAISettings> settings)
    {
        _httpClientFactory = httpClientFactory;
        _logger = logger;
        _settings = settings.Value;
    }

    /// <summary>
    /// Generates an audio guide for an artwork using AI text-to-speech
    /// </summary>
    public async Task<Result<AudioGuideResponse>> GenerateAudioGuideAsync(
        string artworkId, 
        string title, 
        string? description,
        string? artistName)
    {
        try
        {
            // Build the script for the audio guide
            var script = BuildAudioScript(title, description, artistName);
            
            // Generate audio using Azure TTS or fallback
            var audioUrl = await GenerateSpeechAsync(script, artworkId);
            
            return Result<AudioGuideResponse>.Success(new AudioGuideResponse
            {
                AudioUrl = audioUrl,
                Duration = EstimateDuration(script),
                Script = script
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to generate audio guide for artwork {ArtworkId}", artworkId);
            return Result<AudioGuideResponse>.Failure("Failed to generate audio guide");
        }
    }

    private string BuildAudioScript(string title, string? description, string? artistName)
    {
        var script = new StringBuilder();
        
        script.AppendLine($"Welcome to the Virtual Art Gallery audio guide.");
        script.AppendLine();
        script.AppendLine($"You are now viewing '{title}'.");
        
        if (!string.IsNullOrEmpty(artistName))
        {
            script.AppendLine($"Created by the talented artist {artistName}.");
        }
        
        script.AppendLine();
        
        if (!string.IsNullOrEmpty(description))
        {
            script.AppendLine(description);
        }
        else
        {
            script.AppendLine("This artwork invites you to explore its intricate details and emotional depth. " +
                             "Take a moment to appreciate the artist's unique vision and technique.");
        }
        
        script.AppendLine();
        script.AppendLine("Thank you for experiencing this artwork with us. " +
                         "Continue your journey through the gallery to discover more inspiring pieces.");
        
        return script.ToString();
    }

    private async Task<string> GenerateSpeechAsync(string text, string artworkId)
    {
        // Option 1: Use Azure Text-to-Speech (Recommended)
        if (!string.IsNullOrEmpty(_settings.AzureSpeechKey))
        {
            return await GenerateAzureSpeechAsync(text, artworkId);
        }
        
        // Option 2: Use ElevenLabs API (Higher quality)
        if (!string.IsNullOrEmpty(_settings.ElevenLabsApiKey))
        {
            return await GenerateElevenLabsSpeechAsync(text, artworkId);
        }
        
        // Option 3: Fallback - return mock URL with text-to-speech service
        return GenerateFallbackSpeechUrl(text);
    }

    private async Task<string> GenerateAzureSpeechAsync(string text, string artworkId)
    {
        using var client = _httpClientFactory.CreateClient();
        
        var requestBody = new
        {
            text = text,
            voice = "en-US-JennyNeural",
            format = "mp3"
        };
        
        client.DefaultRequestHeaders.Add("Ocp-Apim-Subscription-Key", _settings.AzureSpeechKey);
        client.DefaultRequestHeaders.Add("X-Microsoft-OutputFormat", "audio-16khz-128kbitrate-mono-mp3");
        
        var response = await client.PostAsync(
            $"{_settings.AzureSpeechEndpoint}/cognitiveservices/v1",
            new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json"));
        
        if (response.IsSuccessStatusCode)
        {
            var audioBytes = await response.Content.ReadAsByteArrayAsync();
            var audioBase64 = Convert.ToBase64String(audioBytes);
            return $"data:audio/mp3;base64,{audioBase64}";
        }
        
        throw new Exception("Azure TTS failed");
    }

    private async Task<string> GenerateElevenLabsSpeechAsync(string text, string artworkId)
    {
        using var client = _httpClientFactory.CreateClient();
        
        client.DefaultRequestHeaders.Add("xi-api-key", _settings.ElevenLabsApiKey);
        
        var requestBody = new
        {
            text = text,
            model_id = "eleven_monolingual_v1",
            voice_settings = new
            {
                stability = 0.5,
                similarity_boost = 0.75
            }
        };
        
        var response = await client.PostAsync(
            "https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM",
            new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json"));
        
        if (response.IsSuccessStatusCode)
        {
            var audioBytes = await response.Content.ReadAsByteArrayAsync();
            var audioBase64 = Convert.ToBase64String(audioBytes);
            return $"data:audio/mp3;base64,{audioBase64}";
        }
        
        throw new Exception("ElevenLabs TTS failed");
    }

    private string GenerateFallbackSpeechUrl(string text)
    {
        // Using free Voice RSS API for fallback
        var encodedText = Uri.EscapeDataString(text);
        return $"https://api.voicerss.org/?key={_settings.VoiceRssKey}&hl=en-us&src={encodedText}&c=mp3";
    }

    private int EstimateDuration(string script)
    {
        // Average speaking rate: 150 words per minute
        var wordCount = script.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length;
        return (int)Math.Ceiling(wordCount / 150.0 * 60);
    }
}

// Response DTOs
public class AudioGuideResponse
{
    public string AudioUrl { get; set; } = string.Empty;
    public int Duration { get; set; }
    public string Script { get; set; } = string.Empty;
}