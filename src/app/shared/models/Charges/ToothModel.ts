import { Tooth, Surface } from "./tooth";


  // Adult Tooth Maping
  // Buccal is divided into 2 parts by Median Line
  //1:- 1 to 8
  //    1 to 5 front is called Buccal
  //    6 to 8 front is called Labial

  //2:- 9 to 16
  //    12 to 16 front is called Buccal  
  //    9 to 11 front is called Labial 

  // 1 to 16 center is called Occlusal and inner side is called Lingual
  // 1 to 16 side towards median line is called Mesial and opposite to it called Distal

  // .missing-tooth .ready-to-remove .all-selected .(left,right,top,bottom,center)-selected
  
export class ToothModel {

    public tooth_1:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Mesial'),new Surface('Distal'),new Surface('Occlusal'));
    public tooth_2:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Mesial'),new Surface('Distal'),new Surface('Occlusal'));
    public tooth_3:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Mesial'),new Surface('Distal'),new Surface('Occlusal'));
    public tooth_4:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Mesial'),new Surface('Distal'),new Surface('Occlusal'));
    public tooth_5:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Mesial'),new Surface('Distal'),new Surface('Occlusal'));
    
    public tooth_6:  Tooth = new Tooth(new Surface('Distal'),new Surface('Mesial'),new Surface('Facial'),new Surface('Lingual'),new Surface('Occlusal'));
    public tooth_7:  Tooth = new Tooth(new Surface('Distal'),new Surface('Mesial'),new Surface('Facial'),new Surface('Lingual'),new Surface('Occlusal'));
    public tooth_8:  Tooth = new Tooth(new Surface('Distal'),new Surface('Mesial'),new Surface('Facial'),new Surface('Lingual'),new Surface('Occlusal'));
    
    public tooth_9:  Tooth = new Tooth(new Surface('Mesial'),new Surface('Distal'),new Surface('Facial'),new Surface('Lingual'),new Surface('Occlusal'));
    public tooth_10: Tooth = new Tooth(new Surface('Mesial'),new Surface('Distal'),new Surface('Facial'),new Surface('Lingual'),new Surface('Occlusal'));
    public tooth_11: Tooth = new Tooth(new Surface('Mesial'),new Surface('Distal'),new Surface('Facial'),new Surface('Lingual'),new Surface('Occlusal'));
    
    public tooth_12: Tooth = new Tooth(new Surface('Lingual'),new Surface('Buccal'),new Surface('Mesial'),new Surface('Distal'),new Surface('Occlusal'));
    public tooth_13: Tooth = new Tooth(new Surface('Lingual'),new Surface('Buccal'),new Surface('Mesial'),new Surface('Distal'),new Surface('Occlusal'));
    public tooth_14: Tooth = new Tooth(new Surface('Lingual'),new Surface('Buccal'),new Surface('Mesial'),new Surface('Distal'),new Surface('Occlusal'));
    public tooth_15: Tooth = new Tooth(new Surface('Lingual'),new Surface('Buccal'),new Surface('Mesial'),new Surface('Distal'),new Surface('Occlusal'));
    public tooth_16: Tooth = new Tooth(new Surface('Lingual'),new Surface('Buccal'),new Surface('Mesial'),new Surface('Distal'),new Surface('Occlusal'));
    
    public tooth_17:  Tooth = new Tooth(new Surface('Lingual'),new Surface('Buccal'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_18:  Tooth = new Tooth(new Surface('Lingual'),new Surface('Buccal'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_19:  Tooth = new Tooth(new Surface('Lingual'),new Surface('Buccal'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_20:  Tooth = new Tooth(new Surface('Lingual'),new Surface('Buccal'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_21:  Tooth = new Tooth(new Surface('Lingual'),new Surface('Buccal'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    
    public tooth_22:  Tooth = new Tooth(new Surface('Lingual'),new Surface('Facial'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_23:  Tooth = new Tooth(new Surface('Lingual'),new Surface('Facial'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_24:  Tooth = new Tooth(new Surface('Lingual'),new Surface('Facial'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    
    public tooth_25:  Tooth = new Tooth(new Surface('Distal'),new Surface('Mesial'),new Surface('Lingual'),new Surface('Facial'),new Surface('Occlusal'));
    public tooth_26:  Tooth = new Tooth(new Surface('Distal'),new Surface('Mesial'),new Surface('Lingual'),new Surface('Facial'),new Surface('Occlusal'));
    public tooth_27:  Tooth = new Tooth(new Surface('Distal'),new Surface('Mesial'),new Surface('Lingual'),new Surface('Facial'),new Surface('Occlusal'));
    
    public tooth_28:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_29:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_30:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_31:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_32:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));

    public tooth_A:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_B:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_C:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_D:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_E:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_F:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_G:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_H:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_I:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_J:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_K:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_L:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_M:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_N:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_O:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_P:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_Q:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_R:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_S:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));
    public tooth_T:  Tooth = new Tooth(new Surface('Buccal'),new Surface('Lingual'),new Surface('Distal'),new Surface('Mesial'),new Surface('Occlusal'));


    constructor(){
    }

    public getMappingObject(tooth_number) : Tooth{

      var obj: Tooth = new Tooth(new Surface(),new Surface(),new Surface(),new Surface(),new Surface());
      switch (tooth_number) {
        case '1':
          obj = this.tooth_1;
          break;
        case '2':
          obj = this.tooth_2;
          break;
        case '3':
          obj = this.tooth_3;
          break;
        case '4':
          obj = this.tooth_4;
          break;
        case '5':
          obj = this.tooth_5;
          break;
        case '6':
          obj = this.tooth_6;
          break;
        case '7':
          obj = this.tooth_7;
          break;
        case '8':
          obj = this.tooth_8;
          break;
        case '9':
          obj = this.tooth_9;
          break;
        case '10':
          obj = this.tooth_10;
          break;
        case '11':
          obj = this.tooth_11;
          break;
        case '12':
          obj = this.tooth_12;
          break;
        case '13':
          obj = this.tooth_13;
          break;
        case '14':
          obj = this.tooth_14;
          break;
        case '15':
          obj = this.tooth_15;
          break;
        case '16':
          obj = this.tooth_16;
          break;
        case '17':
          obj = this.tooth_17;
          break;
        case '18':
          obj = this.tooth_18;
          break;
        case '19':
          obj = this.tooth_19;
          break;
        case '20':
          obj = this.tooth_20;
          break;
        case '21':
          obj = this.tooth_21;
          break;
        case '22':
          obj = this.tooth_22;
          break;
        case '23':
          obj = this.tooth_23;
          break;
        case '24':
          obj = this.tooth_24;
          break;
        case '25':
          obj = this.tooth_25;
          break;
        case '26':
          obj = this.tooth_26;
          break;
        case '27':
          obj = this.tooth_27;
          break;
        case '28':
          obj = this.tooth_28;
          break;
        case '29':
          obj = this.tooth_29;
          break;
        case '30':
          obj = this.tooth_30;
          break;
        case '31':
          obj = this.tooth_31;
          break;
        case '32':
          obj = this.tooth_32;
          break;
        case 'A':
          obj = this.tooth_A;
          break;
        case 'B':
          obj = this.tooth_B;
          break;
        case 'C':
          obj = this.tooth_C;
          break;
        case 'D':
          obj = this.tooth_D;
          break;
        case 'E':
          obj = this.tooth_E;
          break;
        case 'F':
          obj = this.tooth_F;
          break;
        case 'G':
          obj = this.tooth_G;
          break;
        case 'H':
          obj = this.tooth_H;
          break;
        case 'I':
          obj = this.tooth_I;
          break;
        case 'J':
          obj = this.tooth_J;
          break;
        case 'K':
          obj = this.tooth_K;
          break;
        case 'L':
          obj = this.tooth_L;
          break;
        case 'M':
          obj = this.tooth_M;
          break;
        case 'N':
          obj = this.tooth_N;
          break;
        case 'O':
          obj = this.tooth_O;
          break;
        case 'P':
          obj = this.tooth_P;
          break;
        case 'Q':
          obj = this.tooth_Q;
          break;
        case 'R':
          obj = this.tooth_R;
          break;
        case 'S':
          obj = this.tooth_S;
          break;
        case 'T':
          obj = this.tooth_T;
          break;

      } 
      
      return obj;
    }
}