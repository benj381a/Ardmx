import mido
import sacn
import time

while True: 
    try:
        sender = sacn.sACNsender()  # provide an IP-Address to bind to if you want to send multicast packets from a specific interface
        sender.start()  # start the sending thread
        sender.activate_output(1)  # start sending out data in the 1st universe

        #sender[1].multicast = True  # set multicast to True
        sender[1].destination = "172.16.200.1"  # or provide unicast information.
        # Keep in mind that if multicast is on, unicast is not used

        data = [0]*(8 + 2 + 4 + 2 + 4 + 16 + 4 + 2 + 2)
        datab = [False]*(4+4)

        sender[1].dmx_data = tuple(data)  # some test DMX data
        # sender[1].per_address_priority = tuple([123]*512)  # sets the priority per address to 123 but you could set it different for each channel

        time.sleep(1)  # send the data for 10 seconds


        with mido.open_output("BCF2000 1") as outport:
            with mido.open_input("BCF2000 0") as inport:
                for msg in inport:
                    if msg.type == "pitchwheel":
                        data[msg.channel] = round((msg.pitch+8192)*0.01557917888563)
                        outport.send(msg)
                    elif msg.type == "note_on":
                        match msg.note:
                            case 46:
                                data[8] = msg.velocity
                            case 47:
                                data[9] = msg.velocity
                                
                            case 91:
                                if msg.velocity > 0:
                                    datab[0] = not datab[0]
                                    data[10] = 127 if datab[0] else 0
                                    outport.send(mido.Message('note_on', note=91, velocity=data[10]))
                            case 92:
                                if msg.velocity > 0:
                                    datab[1] = not datab[1]
                                    data[11] = 127 if datab[1] else 0
                                    outport.send(mido.Message('note_on', note=92, velocity=data[11]))
                            case 93:
                                if msg.velocity > 0:
                                    datab[2] = not datab[2]
                                    data[12] = 0 if datab[2] else 127
                                    data[14] = 127 if datab[2] else 0
                                    outport.send(mido.Message('note_on', note=93, velocity=data[12]))
                            case 94:
                                if msg.velocity > 0:
                                    datab[3] = not datab[3]
                                    data[13] = 0 if datab[3] else 127
                                    data[15] = 127 if datab[3] else 0
                                    outport.send(mido.Message('note_on', note=94, velocity=data[13]))
                            case 44:
                                 if msg.velocity > 0:
                                    datab[4] = not datab[4]
                                    data[16] = 127 if datab[4] else 0
                                    outport.send(mido.Message('note_on', note=44, velocity=data[10]))
                            case 40:
                                 if msg.velocity > 0:
                                    datab[5] = not datab[5]
                                    data[17] = 127 if datab[5] else 0
                                    outport.send(mido.Message('note_on', note=40, velocity=data[10]))
                            case 42:
                                 if msg.velocity > 0:
                                    datab[6] = not datab[6]
                                    data[18] = 127 if datab[6] else 0
                                    outport.send(mido.Message('note_on', note=42, velocity=data[10]))
                            case 41:
                                 if msg.velocity > 0:
                                    datab[7] = not datab[7]
                                    data[19] = 127 if datab[7] else 0
                                    outport.send(mido.Message('note_on', note=41, velocity=data[10]))
                            case 16:
                                data[20] = msg.velocity
                            case 17:
                                data[21] = msg.velocity
                            case 18:
                                data[22] = msg.velocity
                            case 19:
                                data[23] = msg.velocity
                            case 20:
                                data[24] = msg.velocity
                            case 21:
                                data[25] = msg.velocity
                            case 22:
                                data[26] = msg.velocity
                            case 23:
                                data[34] = msg.velocity
                            case 24:
                                data[27] = msg.velocity
                            case 25:
                                data[28] = msg.velocity
                            case 26:
                                data[29] = msg.velocity
                            case 27:
                                data[30] = msg.velocity
                            case 28:
                                data[31] = msg.velocity
                            case 29:
                                data[32] = msg.velocity
                            case 30:
                                data[33] = msg.velocity
                            case 31:
                                data[35] = msg.velocity  
                            case 32:
                                data[36] = msg.velocity                       
                            case 33:
                                data[37] = msg.velocity      
                            case 34:
                                data[38] = msg.velocity      
                            case 39:
                                data[39] = msg.velocity       
                            case 70:
                                data[40] = msg.velocity 
                            case 76:
                                data[41] = msg.velocity              
                            case 80:
                                data[42] = msg.velocity          
                            case 81:
                                data[43] = msg.velocity                                  
                    sender[1].dmx_data = tuple(data)
                    print(data)

        sender.stop()  # do not forget to stop the senderc
    except:
        print("An Error occured")