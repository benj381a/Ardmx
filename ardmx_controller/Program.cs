using Ardmx.Art_Net;
using System;
using System.Diagnostics;
using System.Threading;

namespace Ardmx.ardmx_controller
{
    internal class Program
    {
        static void Main(string[] args)
        {
            Console.WriteLine("Begin");
            ConsoleKeyInfo cki;
            new Thread(() =>
            {
                Console.WriteLine("Escape thread started: press X to start cmd instance");
                while (true)
                {
                    do
                    {
                        while (Console.KeyAvailable == false)
                            Thread.Sleep(250); // Loop until input is entered.
                        cki = Console.ReadKey(true);
                    } while (cki.Key != ConsoleKey.X);

                    Process.Start("cmd", "/c start cmd");
                }
            }).Start();
            ArtNet.Begin();
        }
    }
}
