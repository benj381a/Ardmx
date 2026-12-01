import sacn
import time

sender = sacn.sACNsender()  # provide an IP-Address to bind to if you want to send multicast packets from a specific interface
sender.start()  # start the sending thread
sender.activate_output(1)  # start sending out data in the 1st universe

#sender[1].multicast = True  # set multicast to True
sender[1].destination = "172.16.200.1"  # or provide unicast information.
# Keep in mind that if multicast is on, unicast is not used
sender[1].dmx_data = (255, 255)  # some test DMX data
# sender[1].per_address_priority = tuple([123]*512)  # sets the priority per address to 123 but you could set it different for each channel

time.sleep(1)  # send the data for 10 seconds
while True:
    inp = input()
    if inp == "q":
        break
    sender[1].dmx_data = (int(inp),255)

sender.stop()  # do not forget to stop the senderc